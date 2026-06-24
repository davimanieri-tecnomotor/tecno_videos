import '/auth/firebase_auth/auth_util.dart';
import '/backend/backend.dart';
import '/cliente/components_clientes/cabecalho/cabecalho_widget.dart';
import '/cliente/components_clientes/nav_bar_vertical/nav_bar_vertical_widget.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import '/geral/tela_carregamento/tela_carregamento_widget.dart';
import '/videos/components_videos/configuracoes_gestor_videos/configuracoes_gestor_videos_widget.dart';
import '/videos/components_videos/inf_video_edit/inf_video_edit_widget.dart';
import 'dart:ui';
import 'atividades_widget.dart' show AtividadesWidget;
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

class AtividadesModel extends FlutterFlowModel<AtividadesWidget> {
  ///  State fields for stateful widgets in this page.

  // Model for navBarVertical component.
  late NavBarVerticalModel navBarVerticalModel;
  // Model for Cabecalho component.
  late CabecalhoModel cabecalhoModel;

  @override
  void initState(BuildContext context) {
    navBarVerticalModel = createModel(context, () => NavBarVerticalModel());
    cabecalhoModel = createModel(context, () => CabecalhoModel());
  }

  @override
  void dispose() {
    navBarVerticalModel.dispose();
    cabecalhoModel.dispose();
  }
}
