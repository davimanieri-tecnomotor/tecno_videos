import '/auth/firebase_auth/auth_util.dart';
import '/backend/backend.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import 'dart:ui';
import '/flutter_flow/custom_functions.dart' as functions;
import 'produtos_user_widget.dart' show ProdutosUserWidget;
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:collection/collection.dart';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

class ProdutosUserModel extends FlutterFlowModel<ProdutosUserWidget> {
  ///  Local state fields for this component.

  List<DocumentReference> produtosReferencia = [];
  void addToProdutosReferencia(DocumentReference item) =>
      produtosReferencia.add(item);
  void removeFromProdutosReferencia(DocumentReference item) =>
      produtosReferencia.remove(item);
  void removeAtIndexFromProdutosReferencia(int index) =>
      produtosReferencia.removeAt(index);
  void insertAtIndexInProdutosReferencia(int index, DocumentReference item) =>
      produtosReferencia.insert(index, item);
  void updateProdutosReferenciaAtIndex(
          int index, Function(DocumentReference) updateFn) =>
      produtosReferencia[index] = updateFn(produtosReferencia[index]);

  ///  State fields for stateful widgets in this component.

  // Stores action output result for [Firestore Query - Query a collection] action in produtos_user widget.
  UserRecord? usuario;

  @override
  void initState(BuildContext context) {}

  @override
  void dispose() {}
}
