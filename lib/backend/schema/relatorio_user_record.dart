import 'dart:async';

import 'package:collection/collection.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class RelatorioUserRecord extends FirestoreRecord {
  RelatorioUserRecord._(
    DocumentReference reference,
    Map<String, dynamic> data,
  ) : super(reference, data) {
    _initializeFields();
  }

  // "id_relatorio" field.
  String? _idRelatorio;
  String get idRelatorio => _idRelatorio ?? '';
  bool hasIdRelatorio() => _idRelatorio != null;

  // "ano_mes" field.
  List<String>? _anoMes;
  List<String> get anoMes => _anoMes ?? const [];
  bool hasAnoMes() => _anoMes != null;

  // "user" field.
  DocumentReference? _user;
  DocumentReference? get user => _user;
  bool hasUser() => _user != null;

  // "pendente" field.
  bool? _pendente;
  bool get pendente => _pendente ?? false;
  bool hasPendente() => _pendente != null;

  void _initializeFields() {
    _idRelatorio = snapshotData['id_relatorio'] as String?;
    _anoMes = getDataList(snapshotData['ano_mes']);
    _user = snapshotData['user'] as DocumentReference?;
    _pendente = snapshotData['pendente'] as bool?;
  }

  static CollectionReference get collection =>
      FirebaseFirestore.instance.collection('relatorio_user');

  static Stream<RelatorioUserRecord> getDocument(DocumentReference ref) =>
      ref.snapshots().map((s) => RelatorioUserRecord.fromSnapshot(s));

  static Future<RelatorioUserRecord> getDocumentOnce(DocumentReference ref) =>
      ref.get().then((s) => RelatorioUserRecord.fromSnapshot(s));

  static RelatorioUserRecord fromSnapshot(DocumentSnapshot snapshot) =>
      RelatorioUserRecord._(
        snapshot.reference,
        mapFromFirestore(snapshot.data() as Map<String, dynamic>),
      );

  static RelatorioUserRecord getDocumentFromData(
    Map<String, dynamic> data,
    DocumentReference reference,
  ) =>
      RelatorioUserRecord._(reference, mapFromFirestore(data));

  @override
  String toString() =>
      'RelatorioUserRecord(reference: ${reference.path}, data: $snapshotData)';

  @override
  int get hashCode => reference.path.hashCode;

  @override
  bool operator ==(other) =>
      other is RelatorioUserRecord &&
      reference.path.hashCode == other.reference.path.hashCode;
}

Map<String, dynamic> createRelatorioUserRecordData({
  String? idRelatorio,
  DocumentReference? user,
  bool? pendente,
}) {
  final firestoreData = mapToFirestore(
    <String, dynamic>{
      'id_relatorio': idRelatorio,
      'user': user,
      'pendente': pendente,
    }.withoutNulls,
  );

  return firestoreData;
}

class RelatorioUserRecordDocumentEquality
    implements Equality<RelatorioUserRecord> {
  const RelatorioUserRecordDocumentEquality();

  @override
  bool equals(RelatorioUserRecord? e1, RelatorioUserRecord? e2) {
    const listEquality = ListEquality();
    return e1?.idRelatorio == e2?.idRelatorio &&
        listEquality.equals(e1?.anoMes, e2?.anoMes) &&
        e1?.user == e2?.user &&
        e1?.pendente == e2?.pendente;
  }

  @override
  int hash(RelatorioUserRecord? e) => const ListEquality()
      .hash([e?.idRelatorio, e?.anoMes, e?.user, e?.pendente]);

  @override
  bool isValidKey(Object? o) => o is RelatorioUserRecord;
}
