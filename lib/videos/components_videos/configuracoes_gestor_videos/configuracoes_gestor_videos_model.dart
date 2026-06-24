import '/auth/firebase_auth/auth_util.dart';
import '/backend/backend.dart';
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import '/videos/components_videos/cadastro_categoria_video/cadastro_categoria_video_widget.dart';
import '/videos/components_videos/enviar_component_editor/enviar_component_editor_widget.dart';
import 'dart:ui';
import '/custom_code/actions/index.dart' as actions;
import 'configuracoes_gestor_videos_widget.dart'
    show ConfiguracoesGestorVideosWidget;
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:collection/collection.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

class ConfiguracoesGestorVideosModel
    extends FlutterFlowModel<ConfiguracoesGestorVideosWidget> {
  ///  State fields for stateful widgets in this component.

  // Stores action output result for [Firestore Query - Query a collection] action in Row widget.
  List<VideoRecord>? videos;
  // Stores action output result for [Firestore Query - Query a collection] action in Row widget.
  List<UserRecord>? listaUsuarios;

  @override
  void initState(BuildContext context) {}

  @override
  void dispose() {}
}
