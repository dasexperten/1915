class_name Arms extends SkeletonModifier3D
# After the recorded movement: the right arm points where he aims, the left hand comes up to support it.
var aim := 0.0
var dir := Vector3.FORWARD      # world space
var two := false                # a rifle needs both hands
var kick := 0.0

func _point(sk: Skeleton3D, bone: String, child: String, d: Vector3, w: float) -> void:
	var i := sk.find_bone(bone)
	var c := sk.find_bone(child)
	if i < 0 or c < 0 or w <= 0.001: return
	var g := sk.get_bone_global_pose(i)
	var now := (sk.get_bone_global_pose(c).origin - g.origin).normalized()
	var to := now.slerp(d, w).normalized()
	var q := Quaternion(now, to)
	var nb := Basis(q) * g.basis
	var par := sk.get_bone_parent(i)
	var pb := sk.get_bone_global_pose(par).basis if par >= 0 else Basis()
	sk.set_bone_pose_rotation(i, (pb.orthonormalized().inverse() * nb.orthonormalized()).get_rotation_quaternion())

func _process_modification() -> void:
	var sk := get_skeleton()
	if sk == null or aim < 0.002: return
	var d := (sk.global_basis.orthonormalized().inverse() * dir).normalized()
	var side := Vector3.UP.cross(d).normalized()       # his left
	var up := d.cross(side).normalized()
	d = (d + up * kick * 0.35).normalized()
	if two:
		_point(sk, "RightArm", "RightForeArm", (d * 0.35 - up * 0.75 - side * 0.55).normalized(), aim)
		_point(sk, "RightForeArm", "RightHand", (d * 0.75 + up * 0.55 + side * 0.45).normalized(), aim)
		_point(sk, "LeftArm", "LeftForeArm", (d * 0.75 - up * 0.45 - side * 0.15).normalized(), aim)
		_point(sk, "LeftForeArm", "LeftHand", (d * 0.8 + up * 0.35 - side * 0.45).normalized(), aim)
	else:
		_point(sk, "RightArm", "RightForeArm", (d + side * 0.12 - up * 0.08).normalized(), aim)
		_point(sk, "RightForeArm", "RightHand", (d + side * 0.16 + up * 0.05).normalized(), aim)
		_point(sk, "LeftArm", "LeftForeArm", (d * 0.8 - up * 0.45 - side * 0.15).normalized(), aim)
		_point(sk, "LeftForeArm", "LeftHand", (d * 0.8 + up * 0.28 - side * 0.72).normalized(), aim)
