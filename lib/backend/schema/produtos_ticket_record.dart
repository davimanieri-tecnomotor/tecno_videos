import 'dart:async';

import 'package:collection/collection.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class ProdutosTicketRecord extends FirestoreRecord {
  ProdutosTicketRecord._(
    DocumentReference reference,
    Map<String, dynamic> data,
  ) : super(reference, data) {
    _initializeFields();
  }

  // "nome" field.
  String? _nome;
  String get nome => _nome ?? '';
  bool hasNome() => _nome != null;

  // "valor" field.
  double? _valor;
  double get valor => _valor ?? 0.0;
  bool hasValor() => _valor != null;

  // "codigo" field.
  String? _codigo;
  String get codigo => _codigo ?? '';
  bool hasCodigo() => _codigo != null;

  // "qtd" field.
  int? _qtd;
  int get qtd => _qtd ?? 0;
  bool hasQtd() => _qtd != null;

  // "id_custom" field.
  String? _idCustom;
  String get idCustom => _idCustom ?? '';
  bool hasIdCustom() => _idCustom != null;

  void _initializeFields() {
    _nome = snapshotData['nome'] as String?;
    _valor = castToType<double>(snapshotData['valor']);
    _codigo = snapshotData['codigo'] as String?;
    _qtd = castToType<int>(snapshotData['qtd']);
    _idCustom = snapshotData['id_custom'] as String?;
  }

  static CollectionReference get collection =>
      FirebaseFirestore.instance.collection('produtos_ticket');

  static Stream<ProdutosTicketRecord> getDocument(DocumentReference ref) =>
      ref.snapshots().map((s) => ProdutosTicketRecord.fromSnapshot(s));

  static Future<ProdutosTicketRecord> getDocumentOnce(DocumentReference ref) =>
      ref.get().then((s) => ProdutosTicketRecord.fromSnapshot(s));

  static ProdutosTicketRecord fromSnapshot(DocumentSnapshot snapshot) =>
      ProdutosTicketRecord._(
        snapshot.reference,
        mapFromFirestore(snapshot.data() as Map<String, dynamic>),
      );

  static ProdutosTicketRecord getDocumentFromData(
    Map<String, dynamic> data,
    DocumentReference reference,
  ) =>
      ProdutosTicketRecord._(reference, mapFromFirestore(data));

  @override
  String toString() =>
      'ProdutosTicketRecord(reference: ${reference.path}, data: $snapshotData)';

  @override
  int get hashCode => reference.path.hashCode;

  @override
  bool operator ==(other) =>
      other is ProdutosTicketRecord &&
      reference.path.hashCode == other.reference.path.hashCode;
}

Map<String, dynamic> createProdutosTicketRecordData({
  String? nome,
  double? valor,
  String? codigo,
  int? qtd,
  String? idCustom,
}) {
  final firestoreData = mapToFirestore(
    <String, dynamic>{
      'nome': nome,
      'valor': valor,
      'codigo': codigo,
      'qtd': qtd,
      'id_custom': idCustom,
    }.withoutNulls,
  );

  return firestoreData;
}

class ProdutosTicketRecordDocumentEquality
    implements Equality<ProdutosTicketRecord> {
  const ProdutosTicketRecordDocumentEquality();

  @override
  bool equals(ProdutosTicketRecord? e1, ProdutosTicketRecord? e2) {
    return e1?.nome == e2?.nome &&
        e1?.valor == e2?.valor &&
        e1?.codigo == e2?.codigo &&
        e1?.qtd == e2?.qtd &&
        e1?.idCustom == e2?.idCustom;
  }

  @override
  int hash(ProdutosTicketRecord? e) => const ListEquality()
      .hash([e?.nome, e?.valor, e?.codigo, e?.qtd, e?.idCustom]);

  @override
  bool isValidKey(Object? o) => o is ProdutosTicketRecord;
}
