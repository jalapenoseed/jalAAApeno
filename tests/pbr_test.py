"""Run python3 tests/pbr_test.py. Add PBR_BROWSER=1 for Three.js r170 + Chromium."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from urllib.parse import urlparse

import numpy as np
from PIL import Image, PngImagePlugin

REPO = Path(__file__).resolve().parents[1]
SKILL = REPO / "plugins/jalaaapeno/skills/jalaaapeno"


class Materials(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.src = Path(t.name)
        self.out = self.src / "packed"
        self.size = (48, 32)
        x = np.arange(self.size[0])[None, :] / self.size[0]
        y = np.arange(self.size[1])[:, None] / self.size[1]
        self.height = np.rint(32768 + 14000 * (np.sin(2*np.pi*x) + np.sin(2*np.pi*y))).astype('uint16')
        Image.fromarray(self.height).save(self.src / "height.png")
        info = PngImagePlugin.PngInfo()
        info.add_text("origin", "local source information")
        Image.new('RGB', self.size, (91, 80, 24)).save(self.src / "albedo.png", pnginfo=info)
        Image.new('L', self.size, 55).save(self.src / "roughness.png")
        (self.src / 'ref.txt').write_text('Do not copy')

    def invoke(self, *options, fail=None):
        call = subprocess.run([sys.executable, SKILL / "scripts/pbr.py", self.src, self.out,
                               "--size", "1", "0.5", "--relief-mm", "15", *options],
                              capture_output=True, text=True)
        if fail:
            self.assertNotEqual(call.returncode, 0)
            self.assertIn(fail, call.stderr)
            self.assertFalse(self.out.exists())
            return
        self.assertEqual(call.returncode, 0, call.stderr)
        return json.loads((self.out / "material.json").read_text())

    def test_channels(self):
        m = self.invoke("--strict-seams", "--metalness", "1")
        self.assertEqual({f.name for f in self.out.iterdir()}, {"material.json", *m["maps"].values()})
        self.assertEqual(m["constants"], {"ao": 1.0, "metalness": 1.0})
        self.assertEqual(m["sizeMeters"], [1, 0.5])
        with Image.open(self.out / "BaseColor.png") as im:
            self.assertNotIn("origin", im.info)
        def read(name):
            with Image.open(self.out / m["maps"][name]) as img:
                return np.array(img)
        np.testing.assert_array_equal(read("height"), self.height)
        self.assertTrue(np.all(read("orm") == [255, 55, 255]))
        gl, dx = read("normalGL"), read("normalDX")
        self.assertLess(gl[0,0,0], 128)
        self.assertGreater(gl[0,0,1], 128)
        self.assertTrue(np.all(255 - gl[:,:,1] == dx[:,:,1]))
        self.assertTrue(np.all(gl[:,:,[0,2]] == dx[:,:,[0,2]]))

    def test_validation(self):
        Image.new('L', (1,1)).save(self.src / "ao.png")
        self.invoke(fail="ao.png")
        (self.src / 'ao.png').unlink()
        self.invoke("--bump-mm", "1", fail='bump.png')
        self.invoke("--size", "nan", "1", fail='finite')
        self.height[:, -1] = 0
        Image.fromarray(self.height).save(self.src / "height.png")
        self.invoke("--strict-seams", fail='height.u')
        m = self.invoke("--unique")
        self.assertFalse(m["tile"])
        self.assertEqual(m["wrap"], {})

    def test_bump(self):
        Image.new('L', self.size, 31).save(self.src / 'height.png')
        Image.fromarray(self.height).save(self.src / 'bump.png')
        m = self.invoke("--bump-mm", "10")
        self.assertEqual(m["bumpMeters"], 0.01)
        with Image.open(self.out / "NormalGL.png") as im:
            self.assertGreater(im.getpixel((0,0))[1], 128)
        with Image.open(self.out / "Height.png") as im:
            self.assertEqual(im.getextrema(), (31*257, 31*257))

    @unittest.skipUnless(os.getenv("PBR_BROWSER"), "Optional browser test")
    def test_browser(self):
        from playwright.sync_api import sync_playwright
        self.invoke()
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=os.getenv("CHROME") or shutil.which("chromium"), args=["--enable-unsafe-swiftshader"])
            page = b.new_page()
            def handle(route):
                path = urlparse(route.request.url).path
                if path == "/":
                    return route.fulfill(content_type="text/html", body='<script type="importmap">{"imports":{"three":"/three.js"}}</script>')
                if path == "/three.js":
                    return route.fulfill(path=REPO / "node_modules/three/build/three.module.js")
                if path == "/pbr.js":
                    return route.fulfill(path=SKILL / "assets/pbr.js")
                route.fulfill(path=self.out / Path(path).name)
            page.route("**/*", handle)
            page.goto("http://localhost/")
            r = page.evaluate("""async () => {
                const { loadPBR } = await import('/pbr.js'), T = await import('three');
                const renderer = new T.WebGLRenderer();
                const mat = await loadPBR('material.json', {spanMeters:[3,2], renderer});
                const cam = new T.PerspectiveCamera(40, 1, .1, 10);
                cam.position.z = 2;
                const scene = new T.Scene();
                scene.add(new T.Mesh(new T.PlaneGeometry(2,2), mat), new T.AmbientLight(0xffffff, 2));
                renderer.setSize(64,64);
                renderer.render(scene, cam);
                const gl = renderer.getContext(), pixel = new Uint8Array(4);
                gl.readPixels(32,32,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
                const checks = [pixel[0]>0, mat.map.colorSpace===T.SRGBColorSpace, mat.normalMap.colorSpace===T.NoColorSpace,
                  mat.map.repeat.equals(new T.Vector2(3,4)), mat.map.flipY, mat.aoMap===mat.metalnessMap, gl.getError()===0];
                mat.dispose();
                const second = await loadPBR('material.json', {gltf:true});
                checks.push(!second.normalMap.flipY);
                second.dispose();
                renderer.dispose();
                return checks;
            }""")
            self.assertTrue(all(r), r)
            b.close()


if __name__ == "__main__":
    unittest.main()
