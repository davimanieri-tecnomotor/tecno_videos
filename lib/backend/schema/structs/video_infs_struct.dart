// ignore_for_file: unnecessary_getters_setters

import 'package:cloud_firestore/cloud_firestore.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class VideoInfsStruct extends FFFirebaseStruct {
  VideoInfsStruct({
    String? link,
    FirestoreUtilData firestoreUtilData = const FirestoreUtilData(),
  })  : _link = link,
        super(firestoreUtilData);

  // "link" field.
  String? _link;
  String get link => _link ?? '';
  set link(String? val) => _link = val;

  bool hasLink() => _link != null;

  static VideoInfsStruct fromMap(Map<String, dynamic> data) => VideoInfsStruct(
        link: data['link'] as String?,
      );

  static VideoInfsStruct? maybeFromMap(dynamic data) => data is Map
      ? VideoInfsStruct.fromMap(data.cast<String, dynamic>())
      : null;

  Map<String, dynamic> toMap() => {
        'link': _link,
      }.withoutNulls;

  @override
  Map<String, dynamic> toSerializableMap() => {
        'link': serializeParam(
          _link,
          ParamType.String,
        ),
      }.withoutNulls;

  static VideoInfsStruct fromSerializableMap(Map<String, dynamic> data) =>
      VideoInfsStruct(
        link: deserializeParam(
          data['link'],
          ParamType.String,
          false,
        ),
      );

  @override
  String toString() => 'VideoInfsStruct(${toMap()})';

  @override
  bool operator ==(Object other) {
    return other is VideoInfsStruct && link == other.link;
  }

  @override
  int get hashCode => const ListEquality().hash([link]);
}

VideoInfsStruct createVideoInfsStruct({
  String? link,
  Map<String, dynamic> fieldValues = const {},
  bool clearUnsetFields = true,
  bool create = false,
  bool delete = false,
}) =>
    VideoInfsStruct(
      link: link,
      firestoreUtilData: FirestoreUtilData(
        clearUnsetFields: clearUnsetFields,
        create: create,
        delete: delete,
        fieldValues: fieldValues,
      ),
    );

VideoInfsStruct? updateVideoInfsStruct(
  VideoInfsStruct? videoInfs, {
  bool clearUnsetFields = true,
  bool create = false,
}) =>
    videoInfs
      ?..firestoreUtilData = FirestoreUtilData(
        clearUnsetFields: clearUnsetFields,
        create: create,
      );

void addVideoInfsStructData(
  Map<String, dynamic> firestoreData,
  VideoInfsStruct? videoInfs,
  String fieldName, [
  bool forFieldValue = false,
]) {
  firestoreData.remove(fieldName);
  if (videoInfs == null) {
    return;
  }
  if (videoInfs.firestoreUtilData.delete) {
    firestoreData[fieldName] = FieldValue.delete();
    return;
  }
  final clearFields =
      !forFieldValue && videoInfs.firestoreUtilData.clearUnsetFields;
  if (clearFields) {
    firestoreData[fieldName] = <String, dynamic>{};
  }
  final videoInfsData = getVideoInfsFirestoreData(videoInfs, forFieldValue);
  final nestedData = videoInfsData.map((k, v) => MapEntry('$fieldName.$k', v));

  final mergeFields = videoInfs.firestoreUtilData.create || clearFields;
  firestoreData
      .addAll(mergeFields ? mergeNestedFields(nestedData) : nestedData);
}

Map<String, dynamic> getVideoInfsFirestoreData(
  VideoInfsStruct? videoInfs, [
  bool forFieldValue = false,
]) {
  if (videoInfs == null) {
    return {};
  }
  final firestoreData = mapToFirestore(videoInfs.toMap());

  // Add any Firestore field values
  mapToFirestore(videoInfs.firestoreUtilData.fieldValues)
      .forEach((k, v) => firestoreData[k] = v);

  return forFieldValue ? mergeNestedFields(firestoreData) : firestoreData;
}

List<Map<String, dynamic>> getVideoInfsListFirestoreData(
  List<VideoInfsStruct>? videoInfss,
) =>
    videoInfss?.map((e) => getVideoInfsFirestoreData(e, true)).toList() ?? [];
