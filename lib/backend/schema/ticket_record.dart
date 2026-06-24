import 'dart:async';

import 'package:collection/collection.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class TicketRecord extends FirestoreRecord {
  TicketRecord._(
    DocumentReference reference,
    Map<String, dynamic> data,
  ) : super(reference, data) {
    _initializeFields();
  }

  // "produto" field.
  DocumentReference? _produto;
  DocumentReference? get produto => _produto;
  bool hasProduto() => _produto != null;

  // "nome" field.
  String? _nome;
  String get nome => _nome ?? '';
  bool hasNome() => _nome != null;

  // "user" field.
  DocumentReference? _user;
  DocumentReference? get user => _user;
  bool hasUser() => _user != null;

  // "tempo" field.
  int? _tempo;
  int get tempo => _tempo ?? 0;
  bool hasTempo() => _tempo != null;

  // "dataCriacao" field.
  DateTime? _dataCriacao;
  DateTime? get dataCriacao => _dataCriacao;
  bool hasDataCriacao() => _dataCriacao != null;

  // "dataFim" field.
  DateTime? _dataFim;
  DateTime? get dataFim => _dataFim;
  bool hasDataFim() => _dataFim != null;

  // "id_produto_custom" field.
  String? _idProdutoCustom;
  String get idProdutoCustom => _idProdutoCustom ?? '';
  bool hasIdProdutoCustom() => _idProdutoCustom != null;

  // "qtd" field.
  int? _qtd;
  int get qtd => _qtd ?? 0;
  bool hasQtd() => _qtd != null;

  void _initializeFields() {
    _produto = snapshotData['produto'] as DocumentReference?;
    _nome = snapshotData['nome'] as String?;
    _user = snapshotData['user'] as DocumentReference?;
    _tempo = castToType<int>(snapshotData['tempo']);
    _dataCriacao = snapshotData['dataCriacao'] as DateTime?;
    _dataFim = snapshotData['dataFim'] as DateTime?;
    _idProdutoCustom = snapshotData['id_produto_custom'] as String?;
    _qtd = castToType<int>(snapshotData['qtd']);
  }

  static CollectionReference get collection =>
      FirebaseFirestore.instance.collection('ticket');

  static Stream<TicketRecord> getDocument(DocumentReference ref) =>
      ref.snapshots().map((s) => TicketRecord.fromSnapshot(s));

  static Future<TicketRecord> getDocumentOnce(DocumentReference ref) =>
      ref.get().then((s) => TicketRecord.fromSnapshot(s));

  static TicketRecord fromSnapshot(DocumentSnapshot snapshot) => TicketRecord._(
        snapshot.reference,
        mapFromFirestore(snapshot.data() as Map<String, dynamic>),
      );

  static TicketRecord getDocumentFromData(
    Map<String, dynamic> data,
    DocumentReference reference,
  ) =>
      TicketRecord._(reference, mapFromFirestore(data));

  @override
  String toString() =>
      'TicketRecord(reference: ${reference.path}, data: $snapshotData)';

  @override
  int get hashCode => reference.path.hashCode;

  @override
  bool operator ==(other) =>
      other is TicketRecord &&
      reference.path.hashCode == other.reference.path.hashCode;
}

Map<String, dynamic> createTicketRecordData({
  DocumentReference? produto,
  String? nome,
  DocumentReference? user,
  int? tempo,
  DateTime? dataCriacao,
  DateTime? dataFim,
  String? idProdutoCustom,
  int? qtd,
}) {
  final firestoreData = mapToFirestore(
    <String, dynamic>{
      'produto': produto,
      'nome': nome,
      'user': user,
      'tempo': tempo,
      'dataCriacao': dataCriacao,
      'dataFim': dataFim,
      'id_produto_custom': idProdutoCustom,
      'qtd': qtd,
    }.withoutNulls,
  );

  return firestoreData;
}

class TicketRecordDocumentEquality implements Equality<TicketRecord> {
  const TicketRecordDocumentEquality();

  @override
  bool equals(TicketRecord? e1, TicketRecord? e2) {
    return e1?.produto == e2?.produto &&
        e1?.nome == e2?.nome &&
        e1?.user == e2?.user &&
        e1?.tempo == e2?.tempo &&
        e1?.dataCriacao == e2?.dataCriacao &&
        e1?.dataFim == e2?.dataFim &&
        e1?.idProdutoCustom == e2?.idProdutoCustom &&
        e1?.qtd == e2?.qtd;
  }

  @override
  int hash(TicketRecord? e) => const ListEquality().hash([
        e?.produto,
        e?.nome,
        e?.user,
        e?.tempo,
        e?.dataCriacao,
        e?.dataFim,
        e?.idProdutoCustom,
        e?.qtd
      ]);

  @override
  bool isValidKey(Object? o) => o is TicketRecord;
}
