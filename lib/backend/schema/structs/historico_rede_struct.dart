// ignore_for_file: unnecessary_getters_setters

import 'package:cloud_firestore/cloud_firestore.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class HistoricoRedeStruct extends FFFirebaseStruct {
  HistoricoRedeStruct({
    DateTime? data,
    int? inscritos,
    int? visualizacao,
    FirestoreUtilData firestoreUtilData = const FirestoreUtilData(),
  })  : _data = data,
        _inscritos = inscritos,
        _visualizacao = visualizacao,
        super(firestoreUtilData);

  // "data" field.
  DateTime? _data;
  DateTime? get data => _data;
  set data(DateTime? val) => _data = val;

  bool hasData() => _data != null;

  // "inscritos" field.
  int? _inscritos;
  int get inscritos => _inscritos ?? 0;
  set inscritos(int? val) => _inscritos = val;

  void incrementInscritos(int amount) => inscritos = inscritos + amount;

  bool hasInscritos() => _inscritos != null;

  // "visualizacao" field.
  int? _visualizacao;
  int get visualizacao => _visualizacao ?? 0;
  set visualizacao(int? val) => _visualizacao = val;

  void incrementVisualizacao(int amount) =>
      visualizacao = visualizacao + amount;

  bool hasVisualizacao() => _visualizacao != null;

  static HistoricoRedeStruct fromMap(Map<String, dynamic> data) =>
      HistoricoRedeStruct(
        data: data['data'] as DateTime?,
        inscritos: castToType<int>(data['inscritos']),
        visualizacao: castToType<int>(data['visualizacao']),
      );

  static HistoricoRedeStruct? maybeFromMap(dynamic data) => data is Map
      ? HistoricoRedeStruct.fromMap(data.cast<String, dynamic>())
      : null;

  Map<String, dynamic> toMap() => {
        'data': _data,
        'inscritos': _inscritos,
        'visualizacao': _visualizacao,
      }.withoutNulls;

  @override
  Map<String, dynamic> toSerializableMap() => {
        'data': serializeParam(
          _data,
          ParamType.DateTime,
        ),
        'inscritos': serializeParam(
          _inscritos,
          ParamType.int,
        ),
        'visualizacao': serializeParam(
          _visualizacao,
          ParamType.int,
        ),
      }.withoutNulls;

  static HistoricoRedeStruct fromSerializableMap(Map<String, dynamic> data) =>
      HistoricoRedeStruct(
        data: deserializeParam(
          data['data'],
          ParamType.DateTime,
          false,
        ),
        inscritos: deserializeParam(
          data['inscritos'],
          ParamType.int,
          false,
        ),
        visualizacao: deserializeParam(
          data['visualizacao'],
          ParamType.int,
          false,
        ),
      );

  @override
  String toString() => 'HistoricoRedeStruct(${toMap()})';

  @override
  bool operator ==(Object other) {
    return other is HistoricoRedeStruct &&
        data == other.data &&
        inscritos == other.inscritos &&
        visualizacao == other.visualizacao;
  }

  @override
  int get hashCode =>
      const ListEquality().hash([data, inscritos, visualizacao]);
}

HistoricoRedeStruct createHistoricoRedeStruct({
  DateTime? data,
  int? inscritos,
  int? visualizacao,
  Map<String, dynamic> fieldValues = const {},
  bool clearUnsetFields = true,
  bool create = false,
  bool delete = false,
}) =>
    HistoricoRedeStruct(
      data: data,
      inscritos: inscritos,
      visualizacao: visualizacao,
      firestoreUtilData: FirestoreUtilData(
        clearUnsetFields: clearUnsetFields,
        create: create,
        delete: delete,
        fieldValues: fieldValues,
      ),
    );

HistoricoRedeStruct? updateHistoricoRedeStruct(
  HistoricoRedeStruct? historicoRede, {
  bool clearUnsetFields = true,
  bool create = false,
}) =>
    historicoRede
      ?..firestoreUtilData = FirestoreUtilData(
        clearUnsetFields: clearUnsetFields,
        create: create,
      );

void addHistoricoRedeStructData(
  Map<String, dynamic> firestoreData,
  HistoricoRedeStruct? historicoRede,
  String fieldName, [
  bool forFieldValue = false,
]) {
  firestoreData.remove(fieldName);
  if (historicoRede == null) {
    return;
  }
  if (historicoRede.firestoreUtilData.delete) {
    firestoreData[fieldName] = FieldValue.delete();
    return;
  }
  final clearFields =
      !forFieldValue && historicoRede.firestoreUtilData.clearUnsetFields;
  if (clearFields) {
    firestoreData[fieldName] = <String, dynamic>{};
  }
  final historicoRedeData =
      getHistoricoRedeFirestoreData(historicoRede, forFieldValue);
  final nestedData =
      historicoRedeData.map((k, v) => MapEntry('$fieldName.$k', v));

  final mergeFields = historicoRede.firestoreUtilData.create || clearFields;
  firestoreData
      .addAll(mergeFields ? mergeNestedFields(nestedData) : nestedData);
}

Map<String, dynamic> getHistoricoRedeFirestoreData(
  HistoricoRedeStruct? historicoRede, [
  bool forFieldValue = false,
]) {
  if (historicoRede == null) {
    return {};
  }
  final firestoreData = mapToFirestore(historicoRede.toMap());

  // Add any Firestore field values
  mapToFirestore(historicoRede.firestoreUtilData.fieldValues)
      .forEach((k, v) => firestoreData[k] = v);

  return forFieldValue ? mergeNestedFields(firestoreData) : firestoreData;
}

List<Map<String, dynamic>> getHistoricoRedeListFirestoreData(
  List<HistoricoRedeStruct>? historicoRedes,
) =>
    historicoRedes
        ?.map((e) => getHistoricoRedeFirestoreData(e, true))
        .toList() ??
    [];
