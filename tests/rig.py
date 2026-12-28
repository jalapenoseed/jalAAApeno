"""Create a disposable hinged test mesh and a named motion in factory Blender."""
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,.5))
box=bpy.context.object
bpy.ops.object.transform_apply(location=True,rotation=False,scale=False)
bpy.ops.object.armature_add(enter_editmode=True)
arm=bpy.context.object
bone=arm.data.edit_bones[0]
bone.name="hinge"
bone.head=(0,0,0)
bone.tail=(0,0,1)
bpy.ops.object.mode_set(mode='OBJECT')
box.parent=arm
group=box.vertex_groups.new(name="hinge")
group.add([v.index for v in box.data.vertices],1.0,'REPLACE')
box.modifiers.new("Flex","ARMATURE").object=arm
pose=arm.pose.bones["hinge"]
pose.rotation_mode="XYZ"
for frame,angle in [(1,0),(13,.35),(25,0)]:
    pose.rotation_euler.x=angle
    pose.keyframe_insert(data_path="rotation_euler",frame=frame)
arm.animation_data.action.name="Idle"
bpy.context.scene.frame_set(1)
