import '/flutter_flow/flutter_flow_animations.dart';
import '/flutter_flow/flutter_flow_icon_button.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import 'dart:math';
import 'dart:ui';
import 'editar_perfil_usuer_widget.dart' show EditarPerfilUsuerWidget;
import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_blurhash/flutter_blurhash.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:octo_image/octo_image.dart';
import 'package:provider/provider.dart';

class EditarPerfilUsuerModel extends FlutterFlowModel<EditarPerfilUsuerWidget> {
  ///  State fields for stateful widgets in this component.

  final formKey = GlobalKey<FormState>();
  // State field(s) for TextField_tema widget.
  FocusNode? textFieldTemaFocusNode1;
  TextEditingController? textFieldTemaTextController1;
  String? Function(BuildContext, String?)?
      textFieldTemaTextController1Validator;
  // State field(s) for TextField_tema widget.
  FocusNode? textFieldTemaFocusNode2;
  TextEditingController? textFieldTemaTextController2;
  String? Function(BuildContext, String?)?
      textFieldTemaTextController2Validator;

  @override
  void initState(BuildContext context) {}

  @override
  void dispose() {
    textFieldTemaFocusNode1?.dispose();
    textFieldTemaTextController1?.dispose();

    textFieldTemaFocusNode2?.dispose();
    textFieldTemaTextController2?.dispose();
  }
}
