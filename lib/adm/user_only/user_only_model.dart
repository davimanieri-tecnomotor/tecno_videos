import '/adm/componentes_adm/add_item_ticket/add_item_ticket_widget.dart';
import '/adm/componentes_adm/deveres_parceiro/deveres_parceiro_widget.dart';
import '/adm/componentes_adm/historico_redes/historico_redes_widget.dart';
import '/adm/componentes_adm/popup_historico/popup_historico_widget.dart';
import '/adm/componentes_adm/produtos_user/produtos_user_widget.dart';
import '/adm/componentes_adm/produtos_user_ticket/produtos_user_ticket_widget.dart';
import '/adm/componentes_adm/receita_parceiro/receita_parceiro_widget.dart';
import '/adm/componentes_adm/sugestao/sugestao_widget.dart';
import '/auth/firebase_auth/auth_util.dart';
import '/backend/backend.dart';
import '/backend/firebase_storage/storage.dart';
import '/cliente/components_clientes/cabecalho/cabecalho_widget.dart';
import '/cliente/components_clientes/nav_bar_vertical/nav_bar_vertical_widget.dart';
import '/flutter_flow/flutter_flow_animations.dart';
import '/flutter_flow/flutter_flow_charts.dart';
import '/flutter_flow/flutter_flow_choice_chips.dart';
import '/flutter_flow/flutter_flow_drop_down.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import '/flutter_flow/form_field_controller.dart';
import '/flutter_flow/upload_data.dart';
import 'dart:math';
import 'dart:ui';
import '/flutter_flow/custom_functions.dart' as functions;
import '/index.dart';
import 'user_only_widget.dart' show UserOnlyWidget;
import 'package:cached_network_image/cached_network_image.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

class UserOnlyModel extends FlutterFlowModel<UserOnlyWidget> {
  ///  State fields for stateful widgets in this page.

  // Model for navBarVertical component.
  late NavBarVerticalModel navBarVerticalModel;
  // Model for Cabecalho component.
  late CabecalhoModel cabecalhoModel;
  // State field(s) for TabBar widget.
  TabController? tabBarController;
  int get tabBarCurrentIndex =>
      tabBarController != null ? tabBarController!.index : 0;
  int get tabBarPreviousIndex =>
      tabBarController != null ? tabBarController!.previousIndex : 0;

  // State field(s) for MouseRegion widget.
  bool mouseRegionHovered = false;
  bool isDataUploading_uploadDataCr = false;
  FFUploadedFile uploadedLocalFile_uploadDataCr =
      FFUploadedFile(bytes: Uint8List.fromList([]), originalFilename: '');
  String uploadedFileUrl_uploadDataCr = '';

  // State field(s) for TextField_nome widget.
  FocusNode? textFieldNomeFocusNode;
  TextEditingController? textFieldNomeTextController;
  String? Function(BuildContext, String?)? textFieldNomeTextControllerValidator;
  // State field(s) for Switch_status widget.
  bool? switchStatusValue;
  // State field(s) for TextField_email widget.
  FocusNode? textFieldEmailFocusNode;
  TextEditingController? textFieldEmailTextController;
  String? Function(BuildContext, String?)?
      textFieldEmailTextControllerValidator;
  // State field(s) for TextField_telefone widget.
  FocusNode? textFieldTelefoneFocusNode;
  TextEditingController? textFieldTelefoneTextController;
  String? Function(BuildContext, String?)?
      textFieldTelefoneTextControllerValidator;
  // State field(s) for TextField_meta widget.
  FocusNode? textFieldMetaFocusNode;
  TextEditingController? textFieldMetaTextController;
  String? Function(BuildContext, String?)? textFieldMetaTextControllerValidator;
  // State field(s) for TextField_observacao widget.
  FocusNode? textFieldObservacaoFocusNode;
  TextEditingController? textFieldObservacaoTextController;
  String? Function(BuildContext, String?)?
      textFieldObservacaoTextControllerValidator;
  // State field(s) for ChoiceChips widget.
  FormFieldController<List<String>>? choiceChipsValueController1;
  List<String>? get choiceChipsValues1 => choiceChipsValueController1?.value;
  set choiceChipsValues1(List<String>? val) =>
      choiceChipsValueController1?.value = val;
  // State field(s) for ChoiceChips widget.
  FormFieldController<List<String>>? choiceChipsValueController2;
  List<String>? get choiceChipsValues2 => choiceChipsValueController2?.value;
  set choiceChipsValues2(List<String>? val) =>
      choiceChipsValueController2?.value = val;
  // State field(s) for ChoiceChips widget.
  FormFieldController<List<String>>? choiceChipsValueController3;
  List<String>? get choiceChipsValues3 => choiceChipsValueController3?.value;
  set choiceChipsValues3(List<String>? val) =>
      choiceChipsValueController3?.value = val;
  // State field(s) for DropDown_nivel_acesso widget.
  String? dropDownNivelAcessoValue;
  FormFieldController<String>? dropDownNivelAcessoValueController;
  // State field(s) for DropDown_contrato widget.
  String? dropDownContratoValue;
  FormFieldController<String>? dropDownContratoValueController;
  bool isDataUploading_uploadDataContrato = false;
  FFUploadedFile uploadedLocalFile_uploadDataContrato =
      FFUploadedFile(bytes: Uint8List.fromList([]), originalFilename: '');
  String uploadedFileUrl_uploadDataContrato = '';

  @override
  void initState(BuildContext context) {
    navBarVerticalModel = createModel(context, () => NavBarVerticalModel());
    cabecalhoModel = createModel(context, () => CabecalhoModel());
  }

  @override
  void dispose() {
    navBarVerticalModel.dispose();
    cabecalhoModel.dispose();
    tabBarController?.dispose();
    textFieldNomeFocusNode?.dispose();
    textFieldNomeTextController?.dispose();

    textFieldEmailFocusNode?.dispose();
    textFieldEmailTextController?.dispose();

    textFieldTelefoneFocusNode?.dispose();
    textFieldTelefoneTextController?.dispose();

    textFieldMetaFocusNode?.dispose();
    textFieldMetaTextController?.dispose();

    textFieldObservacaoFocusNode?.dispose();
    textFieldObservacaoTextController?.dispose();
  }
}
