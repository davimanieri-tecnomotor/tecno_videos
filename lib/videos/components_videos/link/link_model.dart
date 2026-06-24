import '/auth/firebase_auth/auth_util.dart';
import '/backend/backend.dart';
import '/backend/schema/enums/enums.dart';
import '/flutter_flow/flutter_flow_choice_chips.dart';
import '/flutter_flow/flutter_flow_drop_down.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import '/flutter_flow/form_field_controller.dart';
import 'dart:ui';
import '/flutter_flow/custom_functions.dart' as functions;
import 'link_widget.dart' show LinkWidget;
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

class LinkModel extends FlutterFlowModel<LinkWidget> {
  ///  Local state fields for this component.

  List<String> listaLink = [];
  void addToListaLink(String item) => listaLink.add(item);
  void removeFromListaLink(String item) => listaLink.remove(item);
  void removeAtIndexFromListaLink(int index) => listaLink.removeAt(index);
  void insertAtIndexInListaLink(int index, String item) =>
      listaLink.insert(index, item);
  void updateListaLinkAtIndex(int index, Function(String) updateFn) =>
      listaLink[index] = updateFn(listaLink[index]);

  List<DocumentReference> listaCategorias = [];
  void addToListaCategorias(DocumentReference item) =>
      listaCategorias.add(item);
  void removeFromListaCategorias(DocumentReference item) =>
      listaCategorias.remove(item);
  void removeAtIndexFromListaCategorias(int index) =>
      listaCategorias.removeAt(index);
  void insertAtIndexInListaCategorias(int index, DocumentReference item) =>
      listaCategorias.insert(index, item);
  void updateListaCategoriasAtIndex(
          int index, Function(DocumentReference) updateFn) =>
      listaCategorias[index] = updateFn(listaCategorias[index]);

  ///  State fields for stateful widgets in this component.

  // State field(s) for TextField_link widget.
  FocusNode? textFieldLinkFocusNode;
  TextEditingController? textFieldLinkTextController;
  String? Function(BuildContext, String?)? textFieldLinkTextControllerValidator;
  DateTime? datePicked;
  // State field(s) for DropDown_rede widget.
  Redes? dropDownRedeValue;
  FormFieldController<Redes>? dropDownRedeValueController;
  // State field(s) for ChoiceChips widget.
  FormFieldController<List<String>>? choiceChipsValueController;
  List<String>? get choiceChipsValues => choiceChipsValueController?.value;
  set choiceChipsValues(List<String>? val) =>
      choiceChipsValueController?.value = val;

  @override
  void initState(BuildContext context) {}

  @override
  void dispose() {
    textFieldLinkFocusNode?.dispose();
    textFieldLinkTextController?.dispose();
  }
}
