import 'dart:async';

import 'package:collection/collection.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class SugestaoVideosRecord extends FirestoreRecord {
  SugestaoVideosRecord._(
    DocumentReference reference,
    Map<String, dynamic> data,
  ) : super(reference, data) {
    _initializeFields();
  }

  // "id_sugestao" field.
  String? _idSugestao;
  String get idSugestao => _idSugestao ?? '';
  bool hasIdSugestao() => _idSugestao != null;

  // "titulo" field.
  String? _titulo;
  String get titulo => _titulo ?? '';
  bool hasTitulo() => _titulo != null;

  // "descricao" field.
  String? _descricao;
  String get descricao => _descricao ?? '';
  bool hasDescricao() => _descricao != null;

  // "criado_em" field.
  DateTime? _criadoEm;
  DateTime? get criadoEm => _criadoEm;
  bool hasCriadoEm() => _criadoEm != null;

  // "user" field.
  DocumentReference? _user;
  DocumentReference? get user => _user;
  bool hasUser() => _user != null;

  // "feito" field.
  bool? _feito;
  bool get feito => _feito ?? false;
  bool hasFeito() => _feito != null;

  // "criador" field.
  String? _criador;
  String get criador => _criador ?? '';
  bool hasCriador() => _criador != null;

  void _initializeFields() {
    _idSugestao = snapshotData['id_sugestao'] as String?;
    _titulo = snapshotData['titulo'] as String?;
    _descricao = snapshotData['descricao'] as String?;
    _criadoEm = snapshotData['criado_em'] as DateTime?;
    _user = snapshotData['user'] as DocumentReference?;
    _feito = snapshotData['feito'] as bool?;
    _criador = snapshotData['criador'] as String?;
  }

  static CollectionReference get collection =>
      FirebaseFirestore.instance.collection('sugestao_videos');

  static Stream<SugestaoVideosRecord> getDocument(DocumentReference ref) =>
      ref.snapshots().map((s) => SugestaoVideosRecord.fromSnapshot(s));

  static Future<SugestaoVideosRecord> getDocumentOnce(DocumentReference ref) =>
      ref.get().then((s) => SugestaoVideosRecord.fromSnapshot(s));

  static SugestaoVideosRecord fromSnapshot(DocumentSnapshot snapshot) =>
      SugestaoVideosRecord._(
        snapshot.reference,
        mapFromFirestore(snapshot.data() as Map<String, dynamic>),
      );

  static SugestaoVideosRecord getDocumentFromData(
    Map<String, dynamic> data,
    DocumentReference reference,
  ) =>
      SugestaoVideosRecord._(reference, mapFromFirestore(data));

  @override
  String toString() =>
      'SugestaoVideosRecord(reference: ${reference.path}, data: $snapshotData)';

  @override
  int get hashCode => reference.path.hashCode;

  @override
  bool operator ==(other) =>
      other is SugestaoVideosRecord &&
      reference.path.hashCode == other.reference.path.hashCode;
}

Map<String, dynamic> createSugestaoVideosRecordData({
  String? idSugestao,
  String? titulo,
  String? descricao,
  DateTime? criadoEm,
  DocumentReference? user,
  bool? feito,
  String? criador,
}) {
  final firestoreData = mapToFirestore(
    <String, dynamic>{
      'id_sugestao': idSugestao,
      'titulo': titulo,
      'descricao': descricao,
      'criado_em': criadoEm,
      'user': user,
      'feito': feito,
      'criador': criador,
    }.withoutNulls,
  );

  return firestoreData;
}

class SugestaoVideosRecordDocumentEquality
    implements Equality<SugestaoVideosRecord> {
  const SugestaoVideosRecordDocumentEquality();

  @override
  bool equals(SugestaoVideosRecord? e1, SugestaoVideosRecord? e2) {
    return e1?.idSugestao == e2?.idSugestao &&
        e1?.titulo == e2?.titulo &&
        e1?.descricao == e2?.descricao &&
        e1?.criadoEm == e2?.criadoEm &&
        e1?.user == e2?.user &&
        e1?.feito == e2?.feito &&
        e1?.criador == e2?.criador;
  }

  @override
  int hash(SugestaoVideosRecord? e) => const ListEquality().hash([
        e?.idSugestao,
        e?.titulo,
        e?.descricao,
        e?.criadoEm,
        e?.user,
        e?.feito,
        e?.criador
      ]);

  @override
  bool isValidKey(Object? o) => o is SugestaoVideosRecord;
}
