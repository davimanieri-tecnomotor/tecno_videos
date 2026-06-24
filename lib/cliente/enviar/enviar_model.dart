import '/auth/firebase_auth/auth_util.dart';
import '/backend/backend.dart';
import '/backend/firebase_storage/storage.dart';
import '/cliente/components_clientes/cabecalho/cabecalho_widget.dart';
import '/cliente/components_clientes/f_a_qupload/f_a_qupload_widget.dart';
import '/cliente/components_clientes/nav_bar_vertical/nav_bar_vertical_widget.dart';
import '/cliente/components_clientes/termos/termos_widget.dart';
import '/flutter_flow/flutter_flow_animations.dart';
import '/flutter_flow/flutter_flow_icon_button.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import '/flutter_flow/upload_data.dart';
import '/geral/tela_carregamento/tela_carregamento_widget.dart';
import 'dart:math';
import 'dart:ui';
import '/flutter_flow/random_data_util.dart' as random_data;
import 'enviar_widget.dart' show EnviarWidget;
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

class EnviarModel extends FlutterFlowModel<EnviarWidget> {
  ///  Local state fields for this page.

  List<String> listaVideos = [];
  void addToListaVideos(String item) => listaVideos.add(item);
  void removeFromListaVideos(String item) => listaVideos.remove(item);
  void removeAtIndexFromListaVideos(int index) => listaVideos.removeAt(index);
  void insertAtIndexInListaVideos(int index, String item) =>
      listaVideos.insert(index, item);
  void updateListaVideosAtIndex(int index, Function(String) updateFn) =>
      listaVideos[index] = updateFn(listaVideos[index]);

  DocumentReference? sugestaoSelecionada;

  ///  State fields for stateful widgets in this page.

  final formKey = GlobalKey<FormState>();
  // Model for navBarVertical component.
  late NavBarVerticalModel navBarVerticalModel;
  // Model for Cabecalho component.
  late CabecalhoModel cabecalhoModel;
  // State field(s) for TextField_tema widget.
  FocusNode? textFieldTemaFocusNode;
  TextEditingController? textFieldTemaTextController;
  String? Function(BuildContext, String?)? textFieldTemaTextControllerValidator;
  String? _textFieldTemaTextControllerValidator(
      BuildContext context, String? val) {
    if (val == null || val.isEmpty) {
      return 'Título necessário';
    }

    return null;
  }

  bool isDataUploading_uploadDataDasCliente = false;
  FFUploadedFile uploadedLocalFile_uploadDataDasCliente =
      FFUploadedFile(bytes: Uint8List.fromList([]), originalFilename: '');
  String uploadedFileUrl_uploadDataDasCliente = '';

  bool isDataUploading_uploadDataMaisVideos = false;
  FFUploadedFile uploadedLocalFile_uploadDataMaisVideos =
      FFUploadedFile(bytes: Uint8List.fromList([]), originalFilename: '');
  String uploadedFileUrl_uploadDataMaisVideos = '';

  // State field(s) for TextField_observacoes widget.
  FocusNode? textFieldObservacoesFocusNode;
  TextEditingController? textFieldObservacoesTextController;
  String? Function(BuildContext, String?)?
      textFieldObservacoesTextControllerValidator;
  // Stores action output result for [Backend Call - Create Document] action in Button widget.
  VideoRecord? criaoDocumento;
  // Model for telaCarregamento component.
  late TelaCarregamentoModel telaCarregamentoModel;

  @override
  void initState(BuildContext context) {
    navBarVerticalModel = createModel(context, () => NavBarVerticalModel());
    cabecalhoModel = createModel(context, () => CabecalhoModel());
    textFieldTemaTextControllerValidator =
        _textFieldTemaTextControllerValidator;
    telaCarregamentoModel = createModel(context, () => TelaCarregamentoModel());
  }

  @override
  void dispose() {
    navBarVerticalModel.dispose();
    cabecalhoModel.dispose();
    textFieldTemaFocusNode?.dispose();
    textFieldTemaTextController?.dispose();

    textFieldObservacoesFocusNode?.dispose();
    textFieldObservacoesTextController?.dispose();

    telaCarregamentoModel.dispose();
  }
}
