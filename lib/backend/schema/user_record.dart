import 'dart:async';

import 'package:collection/collection.dart';

import '/backend/schema/util/firestore_util.dart';
import '/backend/schema/util/schema_util.dart';
import '/backend/schema/enums/enums.dart';

import 'index.dart';
import '/flutter_flow/flutter_flow_util.dart';

class UserRecord extends FirestoreRecord {
  UserRecord._(
    DocumentReference reference,
    Map<String, dynamic> data,
  ) : super(reference, data) {
    _initializeFields();
  }

  // "email" field.
  String? _email;
  String get email => _email ?? '';
  bool hasEmail() => _email != null;

  // "display_name" field.
  String? _displayName;
  String get displayName => _displayName ?? '';
  bool hasDisplayName() => _displayName != null;

  // "photo_url" field.
  String? _photoUrl;
  String get photoUrl => _photoUrl ?? '';
  bool hasPhotoUrl() => _photoUrl != null;

  // "uid" field.
  String? _uid;
  String get uid => _uid ?? '';
  bool hasUid() => _uid != null;

  // "created_time" field.
  DateTime? _createdTime;
  DateTime? get createdTime => _createdTime;
  bool hasCreatedTime() => _createdTime != null;

  // "phone_number" field.
  String? _phoneNumber;
  String get phoneNumber => _phoneNumber ?? '';
  bool hasPhoneNumber() => _phoneNumber != null;

  // "ultimo_login" field.
  DateTime? _ultimoLogin;
  DateTime? get ultimoLogin => _ultimoLogin;
  bool hasUltimoLogin() => _ultimoLogin != null;

  // "nivel_acesso" field.
  String? _nivelAcesso;
  String get nivelAcesso => _nivelAcesso ?? '';
  bool hasNivelAcesso() => _nivelAcesso != null;

  // "observacao" field.
  String? _observacao;
  String get observacao => _observacao ?? '';
  bool hasObservacao() => _observacao != null;

  // "meta" field.
  int? _meta;
  int get meta => _meta ?? 0;
  bool hasMeta() => _meta != null;

  // "contrato" field.
  String? _contrato;
  String get contrato => _contrato ?? '';
  bool hasContrato() => _contrato != null;

  // "especialidades" field.
  List<String>? _especialidades;
  List<String> get especialidades => _especialidades ?? const [];
  bool hasEspecialidades() => _especialidades != null;

  // "tipo_user" field.
  List<String>? _tipoUser;
  List<String> get tipoUser => _tipoUser ?? const [];
  bool hasTipoUser() => _tipoUser != null;

  // "termosImagem" field.
  bool? _termosImagem;
  bool get termosImagem => _termosImagem ?? false;
  bool hasTermosImagem() => _termosImagem != null;

  // "data_aceite_termo" field.
  DateTime? _dataAceiteTermo;
  DateTime? get dataAceiteTermo => _dataAceiteTermo;
  bool hasDataAceiteTermo() => _dataAceiteTermo != null;

  // "status" field.
  bool? _status;
  bool get status => _status ?? false;
  bool hasStatus() => _status != null;

  // "produtos" field.
  List<DocumentReference>? _produtos;
  List<DocumentReference> get produtos => _produtos ?? const [];
  bool hasProdutos() => _produtos != null;

  // "regiaoAtuacao" field.
  List<String>? _regiaoAtuacao;
  List<String> get regiaoAtuacao => _regiaoAtuacao ?? const [];
  bool hasRegiaoAtuacao() => _regiaoAtuacao != null;

  // "arquivo_contrato" field.
  String? _arquivoContrato;
  String get arquivoContrato => _arquivoContrato ?? '';
  bool hasArquivoContrato() => _arquivoContrato != null;

  void _initializeFields() {
    _email = snapshotData['email'] as String?;
    _displayName = snapshotData['display_name'] as String?;
    _photoUrl = snapshotData['photo_url'] as String?;
    _uid = snapshotData['uid'] as String?;
    _createdTime = snapshotData['created_time'] as DateTime?;
    _phoneNumber = snapshotData['phone_number'] as String?;
    _ultimoLogin = snapshotData['ultimo_login'] as DateTime?;
    _nivelAcesso = snapshotData['nivel_acesso'] as String?;
    _observacao = snapshotData['observacao'] as String?;
    _meta = castToType<int>(snapshotData['meta']);
    _contrato = snapshotData['contrato'] as String?;
    _especialidades = getDataList(snapshotData['especialidades']);
    _tipoUser = getDataList(snapshotData['tipo_user']);
    _termosImagem = snapshotData['termosImagem'] as bool?;
    _dataAceiteTermo = snapshotData['data_aceite_termo'] as DateTime?;
    _status = snapshotData['status'] as bool?;
    _produtos = getDataList(snapshotData['produtos']);
    _regiaoAtuacao = getDataList(snapshotData['regiaoAtuacao']);
    _arquivoContrato = snapshotData['arquivo_contrato'] as String?;
  }

  static CollectionReference get collection =>
      FirebaseFirestore.instance.collection('User');

  static Stream<UserRecord> getDocument(DocumentReference ref) =>
      ref.snapshots().map((s) => UserRecord.fromSnapshot(s));

  static Future<UserRecord> getDocumentOnce(DocumentReference ref) =>
      ref.get().then((s) => UserRecord.fromSnapshot(s));

  static UserRecord fromSnapshot(DocumentSnapshot snapshot) => UserRecord._(
        snapshot.reference,
        mapFromFirestore(snapshot.data() as Map<String, dynamic>),
      );

  static UserRecord getDocumentFromData(
    Map<String, dynamic> data,
    DocumentReference reference,
  ) =>
      UserRecord._(reference, mapFromFirestore(data));

  @override
  String toString() =>
      'UserRecord(reference: ${reference.path}, data: $snapshotData)';

  @override
  int get hashCode => reference.path.hashCode;

  @override
  bool operator ==(other) =>
      other is UserRecord &&
      reference.path.hashCode == other.reference.path.hashCode;
}

Map<String, dynamic> createUserRecordData({
  String? email,
  String? displayName,
  String? photoUrl,
  String? uid,
  DateTime? createdTime,
  String? phoneNumber,
  DateTime? ultimoLogin,
  String? nivelAcesso,
  String? observacao,
  int? meta,
  String? contrato,
  bool? termosImagem,
  DateTime? dataAceiteTermo,
  bool? status,
  String? arquivoContrato,
}) {
  final firestoreData = mapToFirestore(
    <String, dynamic>{
      'email': email,
      'display_name': displayName,
      'photo_url': photoUrl,
      'uid': uid,
      'created_time': createdTime,
      'phone_number': phoneNumber,
      'ultimo_login': ultimoLogin,
      'nivel_acesso': nivelAcesso,
      'observacao': observacao,
      'meta': meta,
      'contrato': contrato,
      'termosImagem': termosImagem,
      'data_aceite_termo': dataAceiteTermo,
      'status': status,
      'arquivo_contrato': arquivoContrato,
    }.withoutNulls,
  );

  return firestoreData;
}

class UserRecordDocumentEquality implements Equality<UserRecord> {
  const UserRecordDocumentEquality();

  @override
  bool equals(UserRecord? e1, UserRecord? e2) {
    const listEquality = ListEquality();
    return e1?.email == e2?.email &&
        e1?.displayName == e2?.displayName &&
        e1?.photoUrl == e2?.photoUrl &&
        e1?.uid == e2?.uid &&
        e1?.createdTime == e2?.createdTime &&
        e1?.phoneNumber == e2?.phoneNumber &&
        e1?.ultimoLogin == e2?.ultimoLogin &&
        e1?.nivelAcesso == e2?.nivelAcesso &&
        e1?.observacao == e2?.observacao &&
        e1?.meta == e2?.meta &&
        e1?.contrato == e2?.contrato &&
        listEquality.equals(e1?.especialidades, e2?.especialidades) &&
        listEquality.equals(e1?.tipoUser, e2?.tipoUser) &&
        e1?.termosImagem == e2?.termosImagem &&
        e1?.dataAceiteTermo == e2?.dataAceiteTermo &&
        e1?.status == e2?.status &&
        listEquality.equals(e1?.produtos, e2?.produtos) &&
        listEquality.equals(e1?.regiaoAtuacao, e2?.regiaoAtuacao) &&
        e1?.arquivoContrato == e2?.arquivoContrato;
  }

  @override
  int hash(UserRecord? e) => const ListEquality().hash([
        e?.email,
        e?.displayName,
        e?.photoUrl,
        e?.uid,
        e?.createdTime,
        e?.phoneNumber,
        e?.ultimoLogin,
        e?.nivelAcesso,
        e?.observacao,
        e?.meta,
        e?.contrato,
        e?.especialidades,
        e?.tipoUser,
        e?.termosImagem,
        e?.dataAceiteTermo,
        e?.status,
        e?.produtos,
        e?.regiaoAtuacao,
        e?.arquivoContrato
      ]);

  @override
  bool isValidKey(Object? o) => o is UserRecord;
}
