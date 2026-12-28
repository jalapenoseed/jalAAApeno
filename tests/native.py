"""Run the same movement trace on the available language runtimes. No editor required."""
import ctypes as C
import ctypes.util
import shutil
import subprocess
import tempfile
from pathlib import Path

engines = Path(__file__).resolve().parents[1] / "plugins/jalaaapeno/skills/jalaaapeno/engines"
# Clock in milliseconds, grounded, pressed edge, expected launch. Fresh motor per case.
cases = {
    "coyote": [(0,1,0,0),(99,0,1,1),(104,0,0,0),(180,1,0,0)],
    "late": [(0,1,0,0),(100,0,1,0),(231,1,0,0)],
    "buffer": [(0,0,1,0),(130,1,0,1),(140,1,0,0)],
    "stale contact": [(0,1,1,1),(5,1,1,0),(30,0,0,0),(140,1,0,0),(150,1,1,1)],
    "fresh landing": [(0,1,1,1),(40,0,1,0),(95,0,0,0),(122,1,0,1)],
}
def trace(name, step, reset, assertion):
    lines = []
    for title, rows in cases.items():
        lines.append(reset)
        for ms, floor, press, launch in rows:
            args = f"{ms/1000.0}, {str(bool(floor)).lower()}, {str(bool(press)).lower()}"
            cond = f"{step}({args}) == {str(bool(launch)).lower()}"
            lines.append(assertion.format(cond, f"{title} at {ms} ms"))
    print(name, "trace prepared", flush=True)
    return "\n".join(lines)

def run(*args):
    subprocess.run(args, check=True, cwd=tmp, timeout=30)

with tempfile.TemporaryDirectory() as d:
    tmp = Path(d)
    if shutil.which("g++"):
        t = trace("C++", "j.Step", "j.Reset();", "assert({0});")
        (tmp/"t.cpp").write_text('#include <cassert>\n#include "JalJump.h"\nint main(){FJalJump j;\n'+t+'\n}')
        run("g++","-std=c++17","-pedantic","-Wall","-Werror","-I",engines/"unreal","t.cpp","-o","test")
        run(str(tmp/"test"))
        print("PASS C++")
    else: print("SKIP C++ (g++ missing)")
    if shutil.which("godot"):
        shutil.copy(engines/"godot/jal_jump.gd",tmp)
        (tmp/"project.godot").write_text('config_version=5\n[application]\nconfig/name="Trace"\n')
        t = trace("Godot", "j.step", "j.reset()", 'if not ({0}):\n    push_error("{1}")\n    quit(1)\n    return')
        (tmp/"test.gd").write_text('extends SceneTree\nfunc _initialize():\n    var j = preload("res://jal_jump.gd").new()\n    '+t.replace('\n','\n    ')+'\n    quit(0)\n')
        run("godot","--headless","--path",d,"--script","res://test.gd")
        print("PASS Godot")
        shutil.copy(Path(__file__).with_name("native_godot.gd"), tmp)
        run("godot", "--headless", "--path", d, "--script", "res://native_godot.gd")
    else: print("SKIP Godot (godot missing)")
    lua = ctypes.util.find_library("lua5.4")
    if lua or shutil.which("lua"):
        t = trace("Lua", "j:step", "j:reset()", 'assert({0}, "{1}")')
        test = (engines/"roblox/JalJump.lua").read_text().rsplit('return Jump',1)[0]+'local j = Jump.new()\n'+t
        (tmp/"test.lua").write_text(test)
        if shutil.which("lua"):
            run("lua","test.lua")
        else:
            lib = C.CDLL(lua)
            lib.luaL_newstate.restype = C.c_void_p
            state = C.c_void_p(lib.luaL_newstate())
            lib.luaL_openlibs(state)
            try:
                if lib.luaL_loadstring(state, test.encode()) or lib.lua_pcallk(state,0,0,0,0,None):
                    lib.lua_tolstring.restype = C.c_char_p
                    raise RuntimeError(lib.lua_tolstring(state,-1,None))
            finally:
                lib.lua_close(state)
        print("PASS Lua")
    else: print("SKIP Lua (lua or liblua5.4 missing)")
    if shutil.which("mcs") and shutil.which("mono"):
        t = trace("C#", "j.Step", "j.Reset();", 'if (!({0})) throw new System.Exception("{1}");')
        (tmp/"t.cs").write_text('class Test { static void Main(){var j=new JalJump();\n'+t+'\n}}')
        run("mcs","t.cs",engines/"unity/JalJump.cs")
        run("mono","t.exe")
        print("PASS C#")
    else: print("SKIP C# (mcs/mono missing)")
