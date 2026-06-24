import '/adm/componentes_adm/redireciona/redireciona_widget.dart';
import '/backend/firebase_storage/storage.dart';
import '/flutter_flow/flutter_flow_animations.dart';
import '/flutter_flow/flutter_flow_choice_chips.dart';
import '/flutter_flow/flutter_flow_drop_down.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import '/flutter_flow/form_field_controller.dart';
import '/flutter_flow/upload_data.dart';
import '/geral/tela_carregamento/tela_carregamento_widget.dart';
import 'dart:math';
import 'dart:ui';
import '/custom_code/actions/index.dart' as actions;
import 'cadastrar_user_widget.dart' show CadastrarUserWidget;
import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

class CadastrarUserModel extends FlutterFlowModel<CadastrarUserWidget> {
  ///  State fields for stateful widgets in this component.

  final formKey = GlobalKey<FormState>();
  // State field(s) for MouseRegion widget.
  bool mouseRegionHovered = false;
  bool isDataUploading_uploadDataIok = false;
  FFUploadedFile uploadedLocalFile_uploadDataIok =
      FFUploadedFile(bytes: Uint8List.fromList([]), originalFilename: '');
  String uploadedFileUrl_uploadDataIok = '';

  // State field(s) for TextField_nome widget.
  FocusNode? textFieldNomeFocusNode;
  TextEditingController? textFieldNomeTextController;
  String? Function(BuildContext, String?)? textFieldNomeTextControllerValidator;
  String? _textFieldNomeTextControllerValidator(
      BuildContext context, String? val) {
    if (val == null || val.isEmpty) {
      return 'Escreva aqui o nome';
    }

    return null;
  }

  // State field(s) for Switch widget.
  bool? switchValue;
  // State field(s) for TextField_email widget.
  FocusNode? textFieldEmailFocusNode;
  TextEditingController? textFieldEmailTextController;
  String? Function(BuildContext, String?)?
      textFieldEmailTextControllerValidator;
  String? _textFieldEmailTextControllerValidator(
      BuildContext context, String? val) {
    if (val == null || val.isEmpty) {
      return 'Escreva aqui o email';
    }

    return null;
  }

  // State field(s) for TextField_senha widget.
  FocusNode? textFieldSenhaFocusNode;
  TextEditingController? textFieldSenhaTextController;
  String? Function(BuildContext, String?)?
      textFieldSenhaTextControllerValidator;
  String? _textFieldSenhaTextControllerValidator(
      BuildContext context, String? val) {
    if (val == null || val.isEmpty) {
      return 'Escreva aqui a senha';
    }

    return null;
  }

  // State field(s) for TextField_telefone widget.
  FocusNode? textFieldTelefoneFocusNode;
  TextEditingController? textFieldTelefoneTextController;
  String? Function(BuildContext, String?)?
      textFieldTelefoneTextControllerValidator;
  String? _textFieldTelefoneTextControllerValidator(
      BuildContext context, String? val) {
    if (val == null || val.isEmpty) {
      return 'Digite o número de telefone';
    }

    return null;
  }

  // State field(s) for TextField_meta widget.
  FocusNode? textFieldMetaFocusNode;
  TextEditingController? textFieldMetaTextController;
  String? Function(BuildContext, String?)? textFieldMetaTextControllerValidator;
  String? _textFieldMetaTextControllerValidator(
      BuildContext context, String? val) {
    if (val == null || val.isEmpty) {
      return 'Digite a meta do usuário';
    }

    return null;
  }

  // State field(s) for TextField_observacao widget.
  FocusNode? textFieldObservacaoFocusNode;
  TextEditingController? textFieldObservacaoTextController;
  String? Function(BuildContext, String?)?
      textFieldObservacaoTextControllerValidator;
  // State field(s) for ChoiceChipsEspec widget.
  FormFieldController<List<String>>? choiceChipsEspecValueController;
  List<String>? get choiceChipsEspecValues =>
      choiceChipsEspecValueController?.value;
  set choiceChipsEspecValues(List<String>? val) =>
      choiceChipsEspecValueController?.value = val;
  // State field(s) for ChoiceChipsTipo widget.
  FormFieldController<List<String>>? choiceChipsTipoValueController;
  List<String>? get choiceChipsTipoValues =>
      choiceChipsTipoValueController?.value;
  set choiceChipsTipoValues(List<String>? val) =>
      choiceChipsTipoValueController?.value = val;
  // State field(s) for DropDown_nivel_acesso widget.
  String? dropDownNivelAcessoValue;
  FormFieldController<String>? dropDownNivelAcessoValueController;
  // State field(s) for DropDown_contrato widget.
  String? dropDownContratoValue;
  FormFieldController<String>? dropDownContratoValueController;
  // Stores action output result for [Custom Action - criarUsuario] action in Button widget.
  String? retorno;

  @override
  void initState(BuildContext context) {
    textFieldNomeTextControllerValidator =
        _textFieldNomeTextControllerValidator;
    textFieldEmailTextControllerValidator =
        _textFieldEmailTextControllerValidator;
    textFieldSenhaTextControllerValidator =
        _textFieldSenhaTextControllerValidator;
    textFieldTelefoneTextControllerValidator =
        _textFieldTelefoneTextControllerValidator;
    textFieldMetaTextControllerValidator =
        _textFieldMetaTextControllerValidator;
  }

  @override
  void dispose() {
    textFieldNomeFocusNode?.dispose();
    textFieldNomeTextController?.dispose();

    textFieldEmailFocusNode?.dispose();
    textFieldEmailTextController?.dispose();

    textFieldSenhaFocusNode?.dispose();
    textFieldSenhaTextController?.dispose();

    textFieldTelefoneFocusNode?.dispose();
    textFieldTelefoneTextController?.dispose();

    textFieldMetaFocusNode?.dispose();
    textFieldMetaTextController?.dispose();

    textFieldObservacaoFocusNode?.dispose();
    textFieldObservacaoTextController?.dispose();
  }
}
