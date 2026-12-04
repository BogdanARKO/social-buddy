"""
Reproducible Blender script to generate the high-detail Social Buddy 3D Orb (.glb):
  - OrbOuterShell: high-density optical glass geodesic sphere (subdivisions=5)
  - OrbInnerCore: sculpted techno-glyph sphere with engraved channels, astrolabe rings & bosses
  - OrbInnerRing: segmented bevelled mechanical chrono-ring with Vernier teeth & pivot pins
  - OrbOuterGimbal: orthogonal counter-rotating machined gimbal collar

Run inside Blender:
  blender --background --python scripts/generate_orb.py
"""
import os
import math
import bpy
import bmesh
from mathutils import Vector


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def create_optical_glass_material():
    mat = bpy.data.materials.new(name="OpticalBorosilicateGlass")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new(type="ShaderNodeOutputMaterial")
    bsdf = nodes.new(type="ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.92, 0.98, 1.0, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.02
    bsdf.inputs["IOR"].default_value = 1.52
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = 0.98
    elif "Transmission" in bsdf.inputs:
        bsdf.inputs["Transmission"].default_value = 0.98
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 1.0
        bsdf.inputs["Coat Roughness"].default_value = 0.015

    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def create_engraved_core_material():
    mat = bpy.data.materials.new(name="EngravedChronoCore")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new(type="ShaderNodeOutputMaterial")
    bsdf = nodes.new(type="ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = 0.78
    bsdf.inputs["Roughness"].default_value = 0.20

    tex_coord = nodes.new(type="ShaderNodeTexCoord")
    voronoi = nodes.new(type="ShaderNodeTexVoronoi")
    voronoi.inputs["Scale"].default_value = 9.0

    ramp = nodes.new(type="ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.15
    ramp.color_ramp.elements[0].color = (0.05, 0.20, 0.58, 1.0)  # deep cobalt
    e1 = ramp.color_ramp.elements.new(0.52)
    e1.color = (0.04, 0.74, 0.78, 1.0)  # luminous turquoise
    ramp.color_ramp.elements[1].position = 0.86
    ramp.color_ramp.elements[1].color = (0.96, 0.72, 0.16, 1.0)  # golden amber

    links.new(tex_coord.outputs["Object"], voronoi.inputs["Vector"])
    links.new(voronoi.outputs["Distance"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    if "Emission Color" in bsdf.inputs:
        links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 0.45

    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def evaluate_core_relief(nx: float, ny: float, nz: float):
    theta = math.atan2(nz, nx)
    phi = math.asin(max(-1.0, min(1.0, ny)))
    abs_lat = abs(phi)

    # Equatorial & dual tropic precision channels
    eq_groove = -0.065 * math.exp(-((abs_lat - 0.0) / 0.075) ** 2)
    tropic_groove = -0.042 * math.exp(-((abs_lat - 0.52) / 0.055) ** 2)
    polar_collar = 0.045 * math.exp(-((abs_lat - 1.08) / 0.085) ** 2)

    # 6 meridian channels + 12 harmonic glyph ribs
    meridian_6 = math.cos(theta * 6.0)
    meridian_groove = -0.048 * math.exp(-((abs(meridian_6) - 1.0) / 0.16) ** 2) * math.cos(phi) ** 2

    # Interlocking geometric techno-glyph panels
    panel_wave = math.sin(theta * 12.0 + math.sin(phi * 6.0) * 0.65) * math.cos(phi * 8.0)
    glyph_boss = 0.036 * (1.0 if panel_wave > 0.25 else (-0.8 if panel_wave < -0.45 else 0.0))

    # Fine astrolabe concentric rings
    micro_rings = 0.014 * math.cos(phi * 28.0) * math.sin(theta * 8.0)

    disp = eq_groove + tropic_groove + polar_collar + meridian_groove + glyph_boss + micro_rings
    glyph_mask = max(0.0, min(1.0, (-eq_groove * 9.0) + (-tropic_groove * 10.0) + (0.65 if panel_wave < -0.45 else 0.0)))
    return disp, glyph_mask


def build_sculpted_core(base_radius=0.38):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=base_radius, location=(0, 0, 0))
    core = bpy.context.active_object
    core.name = "OrbInnerCore"

    bm = bmesh.new()
    bm.from_mesh(core.data)
    uv_layer = bm.loops.layers.uv.verify()

    for v in bm.verts:
        n = v.co.normalized()
        disp, _ = evaluate_core_relief(n.x, n.y, n.z)
        v.co = n * (base_radius * (1.0 + disp))

    for face in bm.faces:
        face.smooth = True
        for loop in face.loops:
            n = loop.vert.co.normalized()
            disp, mask = evaluate_core_relief(n.x, n.y, n.z)
            loop[uv_layer].uv = (0.5 + disp * 4.0, mask)

    bm.normal_update()
    bm.to_mesh(core.data)
    bm.free()
    core.data.materials.append(create_engraved_core_material())
    return core


def build_segmented_ring(name, major_r, width, thickness, segments=12, teeth=36):
    mesh = bpy.data.meshes.new(name + "Mesh")
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)

    bm = bmesh.new()
    steps = 144
    rings = []
    profile = [
        (-width * 0.5, -thickness * 0.35),
        (-width * 0.36, -thickness * 0.5),
        (width * 0.36, -thickness * 0.5),
        (width * 0.5, -thickness * 0.35),
        (width * 0.5, thickness * 0.35),
        (width * 0.36, thickness * 0.5),
        (-width * 0.36, thickness * 0.5),
        (-width * 0.5, thickness * 0.35),
    ]

    for i in range(steps):
        ang = (i / steps) * math.tau
        seg_phase = math.cos(ang * segments)
        tooth_phase = math.cos(ang * teeth)
        armor_raise = 0.014 if seg_phase > -0.45 else -0.008
        tooth_bump = 0.008 if tooth_phase > 0.55 else 0.0

        loop_verts = []
        ca, sa = math.cos(ang), math.sin(ang)
        for rad_off, z_off in profile:
            r = major_r + rad_off + (armor_raise + tooth_bump if rad_off > 0 else 0.0)
            z = z_off * (1.18 if seg_phase > -0.45 else 0.72)
            v = bm.verts.new(Vector((r * ca, r * sa, z)))
            loop_verts.append(v)
        rings.append(loop_verts)

    p_len = len(profile)
    for i in range(steps):
        nxt = (i + 1) % steps
        for j in range(p_len):
            jn = (j + 1) % p_len
            f = bm.faces.new((rings[i][j], rings[nxt][j], rings[nxt][jn], rings[i][jn]))
            f.smooth = False

    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj.data.materials.append(create_engraved_core_material())
    return obj


def build_orb():
    clear_scene()

    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=1.0, location=(0, 0, 0))
    shell = bpy.context.active_object
    shell.name = "OrbOuterShell"
    bpy.ops.object.shade_smooth()
    shell.data.materials.append(create_optical_glass_material())

    build_sculpted_core(base_radius=0.38)

    inner_ring = build_segmented_ring("OrbInnerRing", major_r=0.51, width=0.052, thickness=0.030, segments=12, teeth=36)
    inner_ring.rotation_euler = (math.radians(34), math.radians(18), 0)

    outer_gimbal = build_segmented_ring("OrbOuterGimbal", major_r=0.452, width=0.032, thickness=0.022, segments=8, teeth=24)
    outer_gimbal.rotation_euler = (math.radians(-52), math.radians(28), math.radians(15))

    out_path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "src", "assets", "interactive-orb.glb")
    )
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB", export_apply=False)
    print(f"Exported high-detail Blender orb to {out_path}")


if __name__ == "__main__":
    build_orb()
