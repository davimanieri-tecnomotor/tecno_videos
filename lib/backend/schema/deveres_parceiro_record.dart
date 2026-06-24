import 'dart:async';

import 'package:collection/collection.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class DeveresParceiroRecord extends FirestoreRecord {
  DeveresParceiroRecord._(
    DocumentReference reference,
    Map<String, dynamic> data,
  ) : super(reference, data) {
    _initializeFields();
  }

  // "descricao" field.
  String? _descricao;
  String get descricao => _descricao ?? '';
  bool hasDescricao() => _descricao != null;

  // "user" field.
  DocumentReference? _user;
  DocumentReference? get user => _user;
  bool hasUser() => _user != null;

  // "data" field.
  DateTime? _data;
  DateTime? get data => _data;
  bool hasData() => _data != null;

  void _initializeFields() {
    _descricao = snapshotData['descricao'] as String?;
    _user = snapshotData['user'] as DocumentReference?;
    _data = snapshotData['data'] as DateTime?;
  }

  static CollectionReference get collection =>
      FirebaseFirestore.instance.collection('deveres_parceiro');

  static Stream<DeveresParceiroRecord> getDocument(DocumentReference ref) =>
      ref.snapshots().map((s) => DeveresParceiroRecord.fromSnapshot(s));

  static Future<DeveresParceiroRecord> getDocumentOnce(DocumentReference ref) =>
      ref.get().then((s) => DeveresParceiroRecord.fromSnapshot(s));

  static DeveresParceiroRecord fromSnapshot(DocumentSnapshot snapshot) =>
      DeveresParceiroRecord._(
        snapshot.reference,
        mapFromFirestore(snapshot.data() as Map<String, dynamic>),
      );

  static DeveresParceiroRecord getDocumentFromData(
    Map<String, dynamic> data,
    DocumentReference reference,
  ) =>
      DeveresParceiroRecord._(reference, mapFromFirestore(data));

  @override
  String toString() =>
      'DeveresParceiroRecord(reference: ${reference.path}, data: $snapshotData)';

  @override
  int get hashCode => reference.path.hashCode;

  @override
  bool operator ==(other) =>
      other is DeveresParceiroRecord &&
      reference.path.hashCode == other.reference.path.hashCode;
}

Map<String, dynamic> createDeveresParceiroRecordData({
  String? descricao,
  DocumentReference? user,
  DateTime? data,
}) {
  final firestoreData = mapToFirestore(
    <String, dynamic>{
      'descricao': descricao,
      'user': user,
      'data': data,
    }.withoutNulls,
  );

  return firestoreData;
}

class DeveresParceiroRecordDocumentEquality
    implements Equality<DeveresParceiroRecord> {
  const DeveresParceiroRecordDocumentEquality();

  @override
  bool equals(DeveresParceiroRecord? e1, DeveresParceiroRecord? e2) {
    return e1?.descricao == e2?.descricao &&
        e1?.user == e2?.user &&
        e1?.data == e2?.data;
  }

  @override
  int hash(DeveresParceiroRecord? e) =>
      const ListEquality().hash([e?.descricao, e?.user, e?.data]);

  @override
  bool isValidKey(Object? o) => o is DeveresParceiroRecord;
}
