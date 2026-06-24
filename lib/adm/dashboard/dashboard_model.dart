import '/adm/componentes_adm/lista_vazia/lista_vazia_widget.dart';
import '/adm/componentes_adm/metas_pedentens/metas_pedentens_widget.dart';
import '/adm/componentes_adm/video_inf/video_inf_widget.dart';
import '/auth/firebase_auth/auth_util.dart';
import '/backend/backend.dart';
import '/cliente/components_clientes/cabecalho/cabecalho_widget.dart';
import '/cliente/components_clientes/nav_bar_vertical/nav_bar_vertical_widget.dart';
import '/flutter_flow/flutter_flow_animations.dart';
import '/flutter_flow/flutter_flow_calendar.dart';
import '/flutter_flow/flutter_flow_charts.dart';
import '/flutter_flow/flutter_flow_data_table.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import '/geral/tela_carregamento/tela_carregamento_widget.dart';
import 'dart:math';
import 'dart:ui';
import '/flutter_flow/custom_functions.dart' as functions;
import 'dashboard_widget.dart' show DashboardWidget;
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:percent_indicator/percent_indicator.dart';
import 'package:provider/provider.dart';

class DashboardModel extends FlutterFlowModel<DashboardWidget> {
  ///  State fields for stateful widgets in this page.

  // Model for navBarVertical component.
  late NavBarVerticalModel navBarVerticalModel;
  // Model for Cabecalho component.
  late CabecalhoModel cabecalhoModel;
  // State field(s) for Calendar widget.
  DateTimeRange? calendarSelectedDay;
  // State field(s) for PaginatedDataTable widget.
  final paginatedDataTableController =
      FlutterFlowDataTableController<VideoRecord>();

  @override
  void initState(BuildContext context) {
    navBarVerticalModel = createModel(context, () => NavBarVerticalModel());
    cabecalhoModel = createModel(context, () => CabecalhoModel());
    calendarSelectedDay = DateTimeRange(
      start: DateTime.now().startOfDay,
      end: DateTime.now().endOfDay,
    );
  }

  @override
  void dispose() {
    navBarVerticalModel.dispose();
    cabecalhoModel.dispose();
    paginatedDataTableController.dispose();
  }
}
