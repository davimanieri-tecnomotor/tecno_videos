import '/adm/componentes_adm/lista_vazia/lista_vazia_widget.dart';
import '/auth/firebase_auth/auth_util.dart';
import '/backend/backend.dart';
import '/cliente/components_clientes/cabecalho/cabecalho_widget.dart';
import '/cliente/components_clientes/nav_bar_vertical/nav_bar_vertical_widget.dart';
import '/cliente/components_clientes/video_inf_usuario/video_inf_usuario_widget.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import 'dart:ui';
import '/flutter_flow/custom_functions.dart' as functions;
import 'historico_widget.dart' show HistoricoWidget;
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:percent_indicator/percent_indicator.dart';
import 'package:provider/provider.dart';

class HistoricoModel extends FlutterFlowModel<HistoricoWidget> {
  ///  State fields for stateful widgets in this page.

  // Model for navBarVertical component.
  late NavBarVerticalModel navBarVerticalModel;
  // Model for Cabecalho component.
  late CabecalhoModel cabecalhoModel;
  // Model for ListaVazia component.
  late ListaVaziaModel listaVaziaModel;

  @override
  void initState(BuildContext context) {
    navBarVerticalModel = createModel(context, () => NavBarVerticalModel());
    cabecalhoModel = createModel(context, () => CabecalhoModel());
    listaVaziaModel = createModel(context, () => ListaVaziaModel());
  }

  @override
  void dispose() {
    navBarVerticalModel.dispose();
    cabecalhoModel.dispose();
    listaVaziaModel.dispose();
  }
}
