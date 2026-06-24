import 'dart:async';

import 'package:collection/collection.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class ReceitaParceirosRecord extends FirestoreRecord {
  ReceitaParceirosRecord._(
    DocumentReference reference,
    Map<String, dynamic> data,
  ) : super(reference, data) {
    _initializeFields();
  }

  // "preco" field.
  double? _preco;
  double get preco => _preco ?? 0.0;
  bool hasPreco() => _preco != null;

  // "user" field.
  DocumentReference? _user;
  DocumentReference? get user => _user;
  bool hasUser() => _user != null;

  // "descricao" field.
  String? _descricao;
  String get descricao => _descricao ?? '';
  bool hasDescricao() => _descricao != null;

  // "data" field.
  DateTime? _data;
  DateTime? get data => _data;
  bool hasData() => _data != null;

  void _initializeFields() {
    _preco = castToType<double>(snapshotData['preco']);
    _user = snapshotData['user'] as DocumentReference?;
    _descricao = snapshotData['descricao'] as String?;
    _data = snapshotData['data'] as DateTime?;
  }

  static CollectionReference get collection =>
      FirebaseFirestore.instance.collection('receita_parceiros');

  static Stream<ReceitaParceirosRecord> getDocument(DocumentReference ref) =>
      ref.snapshots().map((s) => ReceitaParceirosRecord.fromSnapshot(s));

  static Future<ReceitaParceirosRecord> getDocumentOnce(
          DocumentReference ref) =>
      ref.get().then((s) => ReceitaParceirosRecord.fromSnapshot(s));

  static ReceitaParceirosRecord fromSnapshot(DocumentSnapshot snapshot) =>
      ReceitaParceirosRecord._(
        snapshot.reference,
        mapFromFirestore(snapshot.data() as Map<String, dynamic>),
      );

  static ReceitaParceirosRecord getDocumentFromData(
    Map<String, dynamic> data,
    DocumentReference reference,
  ) =>
      ReceitaParceirosRecord._(reference, mapFromFirestore(data));

  @override
  String toString() =>
      'ReceitaParceirosRecord(reference: ${reference.path}, data: $snapshotData)';

  @override
  int get hashCode => reference.path.hashCode;

  @override
  bool operator ==(other) =>
      other is ReceitaParceirosRecord &&
      reference.path.hashCode == other.reference.path.hashCode;
}

Map<String, dynamic> createReceitaParceirosRecordData({
  double? preco,
  DocumentReference? user,
  String? descricao,
  DateTime? data,
}) {
  final firestoreData = mapToFirestore(
    <String, dynamic>{
      'preco': preco,
      'user': user,
      'descricao': descricao,
      'data': data,
    }.withoutNulls,
  );

  return firestoreData;
}

class ReceitaParceirosRecordDocumentEquality
    implements Equality<ReceitaParceirosRecord> {
  const ReceitaParceirosRecordDocumentEquality();

  @override
  bool equals(ReceitaParceirosRecord? e1, ReceitaParceirosRecord? e2) {
    return e1?.preco == e2?.preco &&
        e1?.user == e2?.user &&
        e1?.descricao == e2?.descricao &&
        e1?.data == e2?.data;
  }

  @override
  int hash(ReceitaParceirosRecord? e) =>
      const ListEquality().hash([e?.preco, e?.user, e?.descricao, e?.data]);

  @override
  bool isValidKey(Object? o) => o is ReceitaParceirosRecord;
}
