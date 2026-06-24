import '/auth/firebase_auth/auth_util.dart';
import '/backend/backend.dart';
import '/flutter_flow/flutter_flow_animations.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import '/videos/components_videos/configuracoes_gestor_videos/configuracoes_gestor_videos_widget.dart';
import 'dart:math';
import 'dart:ui';
import '/flutter_flow/custom_functions.dart' as functions;
import '/flutter_flow/random_data_util.dart' as random_data;
import 'enviar_component_editor_widget.dart' show EnviarComponentEditorWidget;
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:easy_debounce/easy_debounce.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:text_search/text_search.dart';

class EnviarComponentEditorModel
    extends FlutterFlowModel<EnviarComponentEditorWidget> {
  ///  Local state fields for this component.

  List<String> listaVideos = [];
  void addToListaVideos(String item) => listaVideos.add(item);
  void removeFromListaVideos(String item) => listaVideos.remove(item);
  void removeAtIndexFromListaVideos(int index) => listaVideos.removeAt(index);
  void insertAtIndexInListaVideos(int index, String item) =>
      listaVideos.insert(index, item);
  void updateListaVideosAtIndex(int index, Function(String) updateFn) =>
      listaVideos[index] = updateFn(listaVideos[index]);

  UserRecord? usuario;

  ///  State fields for stateful widgets in this component.

  final formKey = GlobalKey<FormState>();
  // State field(s) for TextField_tema widget.
  FocusNode? textFieldTemaFocusNode1;
  TextEditingController? textFieldTemaTextController1;
  String? Function(BuildContext, String?)?
      textFieldTemaTextController1Validator;
  String? _textFieldTemaTextController1Validator(
      BuildContext context, String? val) {
    if (val == null || val.isEmpty) {
      return 'Escreva aqui... is required';
    }

    return null;
  }

  // State field(s) for TextField_link widget.
  FocusNode? textFieldLinkFocusNode;
  TextEditingController? textFieldLinkTextController;
  String? Function(BuildContext, String?)? textFieldLinkTextControllerValidator;
  // State field(s) for TextField_tema widget.
  FocusNode? textFieldTemaFocusNode2;
  TextEditingController? textFieldTemaTextController2;
  String? Function(BuildContext, String?)?
      textFieldTemaTextController2Validator;
  String? _textFieldTemaTextController2Validator(
      BuildContext context, String? val) {
    if (val == null || val.isEmpty) {
      return 'Escreva aqui... is required';
    }

    return null;
  }

  List<UserRecord> simpleSearchResults = [];
  // State field(s) for TextField_observacoes widget.
  FocusNode? textFieldObservacoesFocusNode;
  TextEditingController? textFieldObservacoesTextController;
  String? Function(BuildContext, String?)?
      textFieldObservacoesTextControllerValidator;
  String? _textFieldObservacoesTextControllerValidator(
      BuildContext context, String? val) {
    if (val == null || val.isEmpty) {
      return 'Escreva aqui... is required';
    }

    return null;
  }

  DateTime? datePicked;
  // Stores action output result for [Backend Call - Create Document] action in Button widget.
  VideoRecord? criaoDocumento;

  @override
  void initState(BuildContext context) {
    textFieldTemaTextController1Validator =
        _textFieldTemaTextController1Validator;
    textFieldTemaTextController2Validator =
        _textFieldTemaTextController2Validator;
    textFieldObservacoesTextControllerValidator =
        _textFieldObservacoesTextControllerValidator;
  }

  @override
  void dispose() {
    textFieldTemaFocusNode1?.dispose();
    textFieldTemaTextController1?.dispose();

    textFieldLinkFocusNode?.dispose();
    textFieldLinkTextController?.dispose();

    textFieldTemaFocusNode2?.dispose();
    textFieldTemaTextController2?.dispose();

    textFieldObservacoesFocusNode?.dispose();
    textFieldObservacoesTextController?.dispose();
  }
}
