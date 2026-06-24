import 'dart:async';

import 'package:collection/collection.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class RedeSocialRecord extends FirestoreRecord {
  RedeSocialRecord._(
    DocumentReference reference,
    Map<String, dynamic> data,
  ) : super(reference, data) {
    _initializeFields();
  }

  // "user" field.
  DocumentReference? _user;
  DocumentReference? get user => _user;
  bool hasUser() => _user != null;

  // "nome" field.
  Redes? _nome;
  Redes? get nome => _nome;
  bool hasNome() => _nome != null;

  // "historico" field.
  List<HistoricoRedeStruct>? _historico;
  List<HistoricoRedeStruct> get historico => _historico ?? const [];
  bool hasHistorico() => _historico != null;

  void _initializeFields() {
    _user = snapshotData['user'] as DocumentReference?;
    _nome = snapshotData['nome'] is Redes
        ? snapshotData['nome']
        : deserializeEnum<Redes>(snapshotData['nome']);
    _historico = getStructList(
      snapshotData['historico'],
      HistoricoRedeStruct.fromMap,
    );
  }

  static CollectionReference get collection =>
      FirebaseFirestore.instance.collection('rede_social');

  static Stream<RedeSocialRecord> getDocument(DocumentReference ref) =>
      ref.snapshots().map((s) => RedeSocialRecord.fromSnapshot(s));

  static Future<RedeSocialRecord> getDocumentOnce(DocumentReference ref) =>
      ref.get().then((s) => RedeSocialRecord.fromSnapshot(s));

  static RedeSocialRecord fromSnapshot(DocumentSnapshot snapshot) =>
      RedeSocialRecord._(
        snapshot.reference,
        mapFromFirestore(snapshot.data() as Map<String, dynamic>),
      );

  static RedeSocialRecord getDocumentFromData(
    Map<String, dynamic> data,
    DocumentReference reference,
  ) =>
      RedeSocialRecord._(reference, mapFromFirestore(data));

  @override
  String toString() =>
      'RedeSocialRecord(reference: ${reference.path}, data: $snapshotData)';

  @override
  int get hashCode => reference.path.hashCode;

  @override
  bool operator ==(other) =>
      other is RedeSocialRecord &&
      reference.path.hashCode == other.reference.path.hashCode;
}

Map<String, dynamic> createRedeSocialRecordData({
  DocumentReference? user,
  Redes? nome,
}) {
  final firestoreData = mapToFirestore(
    <String, dynamic>{
      'user': user,
      'nome': nome,
    }.withoutNulls,
  );

  return firestoreData;
}

class RedeSocialRecordDocumentEquality implements Equality<RedeSocialRecord> {
  const RedeSocialRecordDocumentEquality();

  @override
  bool equals(RedeSocialRecord? e1, RedeSocialRecord? e2) {
    const listEquality = ListEquality();
    return e1?.user == e2?.user &&
        e1?.nome == e2?.nome &&
        listEquality.equals(e1?.historico, e2?.historico);
  }

  @override
  int hash(RedeSocialRecord? e) =>
      const ListEquality().hash([e?.user, e?.nome, e?.historico]);

  @override
  bool isValidKey(Object? o) => o is RedeSocialRecord;
}
