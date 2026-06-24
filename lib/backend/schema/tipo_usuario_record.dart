import 'dart:async';

import 'package:collection/collection.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class TipoUsuarioRecord extends FirestoreRecord {
  TipoUsuarioRecord._(
    DocumentReference reference,
    Map<String, dynamic> data,
  ) : super(reference, data) {
    _initializeFields();
  }

  // "id" field.
  String? _id;
  String get id => _id ?? '';
  bool hasId() => _id != null;

  // "nome" field.
  String? _nome;
  String get nome => _nome ?? '';
  bool hasNome() => _nome != null;

  void _initializeFields() {
    _id = snapshotData['id'] as String?;
    _nome = snapshotData['nome'] as String?;
  }

  static CollectionReference get collection =>
      FirebaseFirestore.instance.collection('tipo_usuario');

  static Stream<TipoUsuarioRecord> getDocument(DocumentReference ref) =>
      ref.snapshots().map((s) => TipoUsuarioRecord.fromSnapshot(s));

  static Future<TipoUsuarioRecord> getDocumentOnce(DocumentReference ref) =>
      ref.get().then((s) => TipoUsuarioRecord.fromSnapshot(s));

  static TipoUsuarioRecord fromSnapshot(DocumentSnapshot snapshot) =>
      TipoUsuarioRecord._(
        snapshot.reference,
        mapFromFirestore(snapshot.data() as Map<String, dynamic>),
      );

  static TipoUsuarioRecord getDocumentFromData(
    Map<String, dynamic> data,
    DocumentReference reference,
  ) =>
      TipoUsuarioRecord._(reference, mapFromFirestore(data));

  @override
  String toString() =>
      'TipoUsuarioRecord(reference: ${reference.path}, data: $snapshotData)';

  @override
  int get hashCode => reference.path.hashCode;

  @override
  bool operator ==(other) =>
      other is TipoUsuarioRecord &&
      reference.path.hashCode == other.reference.path.hashCode;
}

Map<String, dynamic> createTipoUsuarioRecordData({
  String? id,
  String? nome,
}) {
  final firestoreData = mapToFirestore(
    <String, dynamic>{
      'id': id,
      'nome': nome,
    }.withoutNulls,
  );

  return firestoreData;
}

class TipoUsuarioRecordDocumentEquality implements Equality<TipoUsuarioRecord> {
  const TipoUsuarioRecordDocumentEquality();

  @override
  bool equals(TipoUsuarioRecord? e1, TipoUsuarioRecord? e2) {
    return e1?.id == e2?.id && e1?.nome == e2?.nome;
  }

  @override
  int hash(TipoUsuarioRecord? e) => const ListEquality().hash([e?.id, e?.nome]);

  @override
  bool isValidKey(Object? o) => o is TipoUsuarioRecord;
}
