import 'dart:async';

import 'package:collection/collection.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class RegiaoAtuacaoRecord extends FirestoreRecord {
  RegiaoAtuacaoRecord._(
    DocumentReference reference,
    Map<String, dynamic> data,
  ) : super(reference, data) {
    _initializeFields();
  }

  // "nome" field.
  String? _nome;
  String get nome => _nome ?? '';
  bool hasNome() => _nome != null;

  // "data_insercao" field.
  String? _dataInsercao;
  String get dataInsercao => _dataInsercao ?? '';
  bool hasDataInsercao() => _dataInsercao != null;

  void _initializeFields() {
    _nome = snapshotData['nome'] as String?;
    _dataInsercao = snapshotData['data_insercao'] as String?;
  }

  static CollectionReference get collection =>
      FirebaseFirestore.instance.collection('regiao_atuacao');

  static Stream<RegiaoAtuacaoRecord> getDocument(DocumentReference ref) =>
      ref.snapshots().map((s) => RegiaoAtuacaoRecord.fromSnapshot(s));

  static Future<RegiaoAtuacaoRecord> getDocumentOnce(DocumentReference ref) =>
      ref.get().then((s) => RegiaoAtuacaoRecord.fromSnapshot(s));

  static RegiaoAtuacaoRecord fromSnapshot(DocumentSnapshot snapshot) =>
      RegiaoAtuacaoRecord._(
        snapshot.reference,
        mapFromFirestore(snapshot.data() as Map<String, dynamic>),
      );

  static RegiaoAtuacaoRecord getDocumentFromData(
    Map<String, dynamic> data,
    DocumentReference reference,
  ) =>
      RegiaoAtuacaoRecord._(reference, mapFromFirestore(data));

  @override
  String toString() =>
      'RegiaoAtuacaoRecord(reference: ${reference.path}, data: $snapshotData)';

  @override
  int get hashCode => reference.path.hashCode;

  @override
  bool operator ==(other) =>
      other is RegiaoAtuacaoRecord &&
      reference.path.hashCode == other.reference.path.hashCode;
}

Map<String, dynamic> createRegiaoAtuacaoRecordData({
  String? nome,
  String? dataInsercao,
}) {
  final firestoreData = mapToFirestore(
    <String, dynamic>{
      'nome': nome,
      'data_insercao': dataInsercao,
    }.withoutNulls,
  );

  return firestoreData;
}

class RegiaoAtuacaoRecordDocumentEquality
    implements Equality<RegiaoAtuacaoRecord> {
  const RegiaoAtuacaoRecordDocumentEquality();

  @override
  bool equals(RegiaoAtuacaoRecord? e1, RegiaoAtuacaoRecord? e2) {
    return e1?.nome == e2?.nome && e1?.dataInsercao == e2?.dataInsercao;
  }

  @override
  int hash(RegiaoAtuacaoRecord? e) =>
      const ListEquality().hash([e?.nome, e?.dataInsercao]);

  @override
  bool isValidKey(Object? o) => o is RegiaoAtuacaoRecord;
}
