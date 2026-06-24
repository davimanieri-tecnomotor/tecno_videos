import '/adm/componentes_adm/historico_redes/historico_redes_widget.dart';
import '/auth/firebase_auth/auth_util.dart';
import '/backend/backend.dart';
import '/backend/schema/enums/enums.dart';
import '/backend/schema/structs/index.dart';
import '/flutter_flow/flutter_flow_drop_down.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import '/flutter_flow/form_field_controller.dart';
import 'dart:ui';
import 'cadsatro_relatorio_redes_widget.dart' show CadsatroRelatorioRedesWidget;
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:collection/collection.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

class CadsatroRelatorioRedesModel
    extends FlutterFlowModel<CadsatroRelatorioRedesWidget> {
  ///  Local state fields for this component.

  Redes? nome = Redes.Instagram;

  List<HistoricoRedeStruct> historico = [];
  void addToHistorico(HistoricoRedeStruct item) => historico.add(item);
  void removeFromHistorico(HistoricoRedeStruct item) => historico.remove(item);
  void removeAtIndexFromHistorico(int index) => historico.removeAt(index);
  void insertAtIndexInHistorico(int index, HistoricoRedeStruct item) =>
      historico.insert(index, item);
  void updateHistoricoAtIndex(
          int index, Function(HistoricoRedeStruct) updateFn) =>
      historico[index] = updateFn(historico[index]);

  ///  State fields for stateful widgets in this component.

  // State field(s) for DropDown widget.
  Redes? dropDownValue;
  FormFieldController<Redes>? dropDownValueController;
  // State field(s) for TextField widget.
  FocusNode? textFieldFocusNode1;
  TextEditingController? textController1;
  String? Function(BuildContext, String?)? textController1Validator;
  // State field(s) for TextField widget.
  FocusNode? textFieldFocusNode2;
  TextEditingController? textController2;
  String? Function(BuildContext, String?)? textController2Validator;
  // Stores action output result for [Firestore Query - Query a collection] action in Button widget.
  RedeSocialRecord? listaOriginal;
  // Stores action output result for [Firestore Query - Query a collection] action in Button widget.
  List<RedeSocialRecord>? existe;

  @override
  void initState(BuildContext context) {}

  @override
  void dispose() {
    textFieldFocusNode1?.dispose();
    textController1?.dispose();

    textFieldFocusNode2?.dispose();
    textController2?.dispose();
  }
}
