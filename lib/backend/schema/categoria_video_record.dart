import 'dart:async';

import 'package:collection/collection.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class CategoriaVideoRecord extends FirestoreRecord {
  CategoriaVideoRecord._(
    DocumentReference reference,
    Map<String, dynamic> data,
  ) : super(reference, data) {
    _initializeFields();
  }

  // "nome" field.
  String? _nome;
  String get nome => _nome ?? '';
  bool hasNome() => _nome != null;

  void _initializeFields() {
    _nome = snapshotData['nome'] as String?;
  }

  static CollectionReference get collection =>
      FirebaseFirestore.instance.collection('categoriaVideo');

  static Stream<CategoriaVideoRecord> getDocument(DocumentReference ref) =>
      ref.snapshots().map((s) => CategoriaVideoRecord.fromSnapshot(s));

  static Future<CategoriaVideoRecord> getDocumentOnce(DocumentReference ref) =>
      ref.get().then((s) => CategoriaVideoRecord.fromSnapshot(s));

  static CategoriaVideoRecord fromSnapshot(DocumentSnapshot snapshot) =>
      CategoriaVideoRecord._(
        snapshot.reference,
        mapFromFirestore(snapshot.data() as Map<String, dynamic>),
      );

  static CategoriaVideoRecord getDocumentFromData(
    Map<String, dynamic> data,
    DocumentReference reference,
  ) =>
      CategoriaVideoRecord._(reference, mapFromFirestore(data));

  @override
  String toString() =>
      'CategoriaVideoRecord(reference: ${reference.path}, data: $snapshotData)';

  @override
  int get hashCode => reference.path.hashCode;

  @override
  bool operator ==(other) =>
      other is CategoriaVideoRecord &&
      reference.path.hashCode == other.reference.path.hashCode;
}

Map<String, dynamic> createCategoriaVideoRecordData({
  String? nome,
}) {
  final firestoreData = mapToFirestore(
    <String, dynamic>{
      'nome': nome,
    }.withoutNulls,
  );

  return firestoreData;
}

class CategoriaVideoRecordDocumentEquality
    implements Equality<CategoriaVideoRecord> {
  const CategoriaVideoRecordDocumentEquality();

  @override
  bool equals(CategoriaVideoRecord? e1, CategoriaVideoRecord? e2) {
    return e1?.nome == e2?.nome;
  }

  @override
  int hash(CategoriaVideoRecord? e) => const ListEquality().hash([e?.nome]);

  @override
  bool isValidKey(Object? o) => o is CategoriaVideoRecord;
}
