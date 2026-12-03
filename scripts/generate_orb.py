"""
Reproducible Blender script to generate the Social Buddy interactive refractive 3D orb.
Run inside Blender:
  blender --background --python scripts/generate_orb.py
"""
import os
import math
import bpy


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def create_glass_shell_material():
    mat = bpy.data.materials.new(name="AuroraGlassShell")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new(type="ShaderNodeOutputMaterial")
    bsdf = nodes.new(type="ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.78, 0.88, 1.0, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.06
    bsdf.inputs["IOR"].default_value = 1.46
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = 0.92
    elif "Transmission" in bsdf.inputs:
        bsdf.inputs["Transmission"].default_value = 0.92
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 1.0
        bsdf.inputs["Coat Roughness"].default_value = 0.04

    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def create_inner_core_material():
    mat = bpy.data.materials.new(name="InnerPrismCore")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new(type="ShaderNodeOutputMaterial")
    bsdf = nodes.new(type="ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = 0.25
    bsdf.inputs["Roughness"].default_value = 0.22

    # Iridescent color ramp driven by Noise Texture for smooth internal color shifts
    tex_coord = nodes.new(type="ShaderNodeTexCoord")
    noise = nodes.new(type="ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 2.6
    noise.inputs["Detail"].default_value = 4.0

    ramp = nodes.new(type="ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.2
    ramp.color_ramp.elements[0].color = (0.13, 0.34, 0.82, 1.0)  # cobalt
    e1 = ramp.color_ramp.elements.new(0.55)
    e1.color = (0.04, 0.68, 0.72, 1.0)  # arctic teal
    ramp.color_ramp.elements[1].position = 0.85
    ramp.color_ramp.elements[1].color = (0.95, 0.62, 0.14, 1.0)  # warm amber

    links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
    links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    if "Emission Color" in bsdf.inputs:
        links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 1.1

    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def build_orb():
    clear_scene()

    # 1. Outer smooth high-density sphere (subdivisions=5 -> smooth vertex deformation)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=1.0, location=(0, 0, 0))
    shell = bpy.context.active_object
    shell.name = "OrbOuterShell"
    bpy.ops.object.shade_smooth()
    shell.data.materials.append(create_glass_shell_material())

    # 2. Inner multifaceted crystal nucleus
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.42, location=(0, 0, 0))
    core = bpy.context.active_object
    core.name = "OrbInnerCore"
    core.data.materials.append(create_inner_core_material())

    # 3. Inner slim meridian ring
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.66,
        minor_radius=0.018,
        major_segments=64,
        minor_segments=12,
        location=(0, 0, 0),
    )
    ring = bpy.context.active_object
    ring.name = "OrbInnerRing"
    ring.rotation_euler = (math.radians(38), math.radians(22), 0)
    bpy.ops.object.shade_smooth()
    ring.data.materials.append(create_inner_core_material())

    out_path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "src", "assets", "interactive-orb.glb")
    )
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB", export_apply=True)
    print(f"Exported Blender orb to {out_path}")


if __name__ == "__main__":
    build_orb()
