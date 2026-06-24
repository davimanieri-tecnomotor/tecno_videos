import 'dart:async';

import 'package:collection/collection.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class VideoRecord extends FirestoreRecord {
  VideoRecord._(
    DocumentReference reference,
    Map<String, dynamic> data,
  ) : super(reference, data) {
    _initializeFields();
  }

  // "id" field.
  String? _id;
  String get id => _id ?? '';
  bool hasId() => _id != null;

  // "user" field.
  DocumentReference? _user;
  DocumentReference? get user => _user;
  bool hasUser() => _user != null;

  // "data_envio" field.
  DateTime? _dataEnvio;
  DateTime? get dataEnvio => _dataEnvio;
  bool hasDataEnvio() => _dataEnvio != null;

  // "tema" field.
  String? _tema;
  String get tema => _tema ?? '';
  bool hasTema() => _tema != null;

  // "observacoes" field.
  String? _observacoes;
  String get observacoes => _observacoes ?? '';
  bool hasObservacoes() => _observacoes != null;

  // "status" field.
  String? _status;
  String get status => _status ?? '';
  bool hasStatus() => _status != null;

  // "aprovado_por" field.
  DocumentReference? _aprovadoPor;
  DocumentReference? get aprovadoPor => _aprovadoPor;
  bool hasAprovadoPor() => _aprovadoPor != null;

  // "data_aprovacao" field.
  DateTime? _dataAprovacao;
  DateTime? get dataAprovacao => _dataAprovacao;
  bool hasDataAprovacao() => _dataAprovacao != null;

  // "link" field.
  List<String>? _link;
  List<String> get link => _link ?? const [];
  bool hasLink() => _link != null;

  // "data_edicao" field.
  DateTime? _dataEdicao;
  DateTime? get dataEdicao => _dataEdicao;
  bool hasDataEdicao() => _dataEdicao != null;

  // "data_entrega" field.
  DateTime? _dataEntrega;
  DateTime? get dataEntrega => _dataEntrega;
  bool hasDataEntrega() => _dataEntrega != null;

  // "rede" field.
  Redes? _rede;
  Redes? get rede => _rede;
  bool hasRede() => _rede != null;

  // "data_programada" field.
  DateTime? _dataProgramada;
  DateTime? get dataProgramada => _dataProgramada;
  bool hasDataProgramada() => _dataProgramada != null;

  // "categoria" field.
  List<String>? _categoria;
  List<String> get categoria => _categoria ?? const [];
  bool hasCategoria() => _categoria != null;

  void _initializeFields() {
    _id = snapshotData['id'] as String?;
    _user = snapshotData['user'] as DocumentReference?;
    _dataEnvio = snapshotData['data_envio'] as DateTime?;
    _tema = snapshotData['tema'] as String?;
    _observacoes = snapshotData['observacoes'] as String?;
    _status = snapshotData['status'] as String?;
    _aprovadoPor = snapshotData['aprovado_por'] as DocumentReference?;
    _dataAprovacao = snapshotData['data_aprovacao'] as DateTime?;
    _link = getDataList(snapshotData['link']);
    _dataEdicao = snapshotData['data_edicao'] as DateTime?;
    _dataEntrega = snapshotData['data_entrega'] as DateTime?;
    _rede = snapshotData['rede'] is Redes
        ? snapshotData['rede']
        : deserializeEnum<Redes>(snapshotData['rede']);
    _dataProgramada = snapshotData['data_programada'] as DateTime?;
    _categoria = getDataList(snapshotData['categoria']);
  }

  static CollectionReference get collection =>
      FirebaseFirestore.instance.collection('Video');

  static Stream<VideoRecord> getDocument(DocumentReference ref) =>
      ref.snapshots().map((s) => VideoRecord.fromSnapshot(s));

  static Future<VideoRecord> getDocumentOnce(DocumentReference ref) =>
      ref.get().then((s) => VideoRecord.fromSnapshot(s));

  static VideoRecord fromSnapshot(DocumentSnapshot snapshot) => VideoRecord._(
        snapshot.reference,
        mapFromFirestore(snapshot.data() as Map<String, dynamic>),
      );

  static VideoRecord getDocumentFromData(
    Map<String, dynamic> data,
    DocumentReference reference,
  ) =>
      VideoRecord._(reference, mapFromFirestore(data));

  @override
  String toString() =>
      'VideoRecord(reference: ${reference.path}, data: $snapshotData)';

  @override
  int get hashCode => reference.path.hashCode;

  @override
  bool operator ==(other) =>
      other is VideoRecord &&
      reference.path.hashCode == other.reference.path.hashCode;
}

Map<String, dynamic> createVideoRecordData({
  String? id,
  DocumentReference? user,
  DateTime? dataEnvio,
  String? tema,
  String? observacoes,
  String? status,
  DocumentReference? aprovadoPor,
  DateTime? dataAprovacao,
  DateTime? dataEdicao,
  DateTime? dataEntrega,
  Redes? rede,
  DateTime? dataProgramada,
}) {
  final firestoreData = mapToFirestore(
    <String, dynamic>{
      'id': id,
      'user': user,
      'data_envio': dataEnvio,
      'tema': tema,
      'observacoes': observacoes,
      'status': status,
      'aprovado_por': aprovadoPor,
      'data_aprovacao': dataAprovacao,
      'data_edicao': dataEdicao,
      'data_entrega': dataEntrega,
      'rede': rede,
      'data_programada': dataProgramada,
    }.withoutNulls,
  );

  return firestoreData;
}

class VideoRecordDocumentEquality implements Equality<VideoRecord> {
  const VideoRecordDocumentEquality();

  @override
  bool equals(VideoRecord? e1, VideoRecord? e2) {
    const listEquality = ListEquality();
    return e1?.id == e2?.id &&
        e1?.user == e2?.user &&
        e1?.dataEnvio == e2?.dataEnvio &&
        e1?.tema == e2?.tema &&
        e1?.observacoes == e2?.observacoes &&
        e1?.status == e2?.status &&
        e1?.aprovadoPor == e2?.aprovadoPor &&
        e1?.dataAprovacao == e2?.dataAprovacao &&
        listEquality.equals(e1?.link, e2?.link) &&
        e1?.dataEdicao == e2?.dataEdicao &&
        e1?.dataEntrega == e2?.dataEntrega &&
        e1?.rede == e2?.rede &&
        e1?.dataProgramada == e2?.dataProgramada &&
        listEquality.equals(e1?.categoria, e2?.categoria);
  }

  @override
  int hash(VideoRecord? e) => const ListEquality().hash([
        e?.id,
        e?.user,
        e?.dataEnvio,
        e?.tema,
        e?.observacoes,
        e?.status,
        e?.aprovadoPor,
        e?.dataAprovacao,
        e?.link,
        e?.dataEdicao,
        e?.dataEntrega,
        e?.rede,
        e?.dataProgramada,
        e?.categoria
      ]);

  @override
  bool isValidKey(Object? o) => o is VideoRecord;
}
