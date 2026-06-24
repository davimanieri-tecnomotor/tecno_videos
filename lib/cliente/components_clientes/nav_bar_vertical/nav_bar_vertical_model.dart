import '/auth/firebase_auth/auth_util.dart';
import '/flutter_flow/flutter_flow_animations.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import 'dart:math';
import 'dart:ui';
import '/index.dart';
import 'nav_bar_vertical_widget.dart' show NavBarVerticalWidget;
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

class NavBarVerticalModel extends FlutterFlowModel<NavBarVerticalWidget> {
  ///  State fields for stateful widgets in this component.

  // State field(s) for MouseRegion_home widget.
  bool mouseRegionHomeHovered = false;
  // State field(s) for MouseRegion_dashboard widget.
  bool mouseRegionDashboardHovered = false;
  // State field(s) for MouseRegion_historico widget.
  bool mouseRegionHistoricoHovered = false;
  // State field(s) for MouseRegion_atividades widget.
  bool mouseRegionAtividadesHovered = false;
  // State field(s) for MouseRegion_videos widget.
  bool mouseRegionVideosHovered = false;
  // State field(s) for MouseRegion_users widget.
  bool mouseRegionUsersHovered = false;
  // State field(s) for MouseRegion_send widget.
  bool mouseRegionSendHovered = false;
  // State field(s) for MouseRegion_config widget.
  bool mouseRegionConfigHovered = false;

  @override
  void initState(BuildContext context) {}

  @override
  void dispose() {}
}
