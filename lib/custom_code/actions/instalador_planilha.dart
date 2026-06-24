// Automatic FlutterFlow imports
import '/backend/backend.dart';
import '/backend/schema/structs/index.dart';
import '/backend/schema/enums/enums.dart';
import '/actions/actions.dart' as action_blocks;
import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import 'index.dart'; // Imports other custom actions
import '/flutter_flow/custom_functions.dart'; // Imports custom functions
import 'package:flutter/material.dart';
// Begin custom action code
// DO NOT REMOVE OR MODIFY THE CODE ABOVE!

import 'dart:convert' show utf8;
import 'package:download/download.dart';
import 'package:collection/collection.dart';

Future instaladorPlanilha(
  List<VideoRecord>? listaVideos,
  List<UserRecord>? listaUsuarios,
) async {
  // Add your function code here!
  final List<VideoRecord> videos = listaVideos ?? [];
  final List<UserRecord> usuarios = listaUsuarios ?? [];

  // Formatação de data
  String formatarData(DateTime? data) {
    if (data == null) return '';
    return DateFormat('dd/MM/yy').format(data);
  }

  // Função para buscar nome de usuário
  String buscarNomeUsuario(DocumentReference? ref) {
    if (ref == null) return '';
    final user = usuarios.firstWhereOrNull((u) => u.reference.id == ref.id);
    return user?.displayName ?? 'Desconhecido';
  }

  // Ordenação por status
  final statusOrdem = {
    'PENDENTE': 0,
    'EDITANDO': 1,
    'ACEITO': 2,
    'EDITADO': 3,
  };

  videos.sort((a, b) {
    final statusA = a.status?.toUpperCase() ?? 'Z';
    final statusB = b.status?.toUpperCase() ?? 'Z';
    return (statusOrdem[statusA] ?? 99).compareTo(statusOrdem[statusB] ?? 99);
  });

  // Cabeçalho CSV
  String fileContent =
      'Número,Usuário,Data Envio,Tema,Observações,Status,Data Aprovação,Entrega,Rede,Categorias,Links';

  int contador = 1;
  for (var video in videos) {
    final usuarioNome = buscarNomeUsuario(video.user);
    final observacoes = _limparCampo(video.observacoes);
    final statusFormatado =
        _limparCampo(video.status?.toUpperCase() ?? 'NÃO DEFINIDO');
    final linksFormatados = _limparCampo(video.link?.join('; ') ?? '');
    final categoriasFormatadas =
        _limparCampo(video.categoria?.join('; ') ?? '');
    final redeNome = _limparCampo(video.rede?.name ?? '');

    fileContent += '\n' +
        '${contador++},' +
        '$usuarioNome,' +
        '${formatarData(video.dataEnvio)},' +
        '${_limparCampo(video.tema)},' +
        '\"$observacoes\",' +
        '$statusFormatado,' +
        '${formatarData(video.dataAprovacao)},' +
        '${formatarData(video.dataEntrega)},' +
        '$redeNome,' +
        '\"$categoriasFormatadas\",' +
        '\"$linksFormatados\"';
  }

  final fileName = "Tecnomotor_${DateTime.now().toIso8601String()}.csv";
  final bytes = utf8.encode('\uFEFF' + fileContent);
  final stream = Stream.fromIterable(bytes);
  return download(stream, fileName);
}

// Limpa campos que possam conter conflito de vírgulas ou quebras
String _limparCampo(String? texto) {
  if (texto == null) return '';
  return texto
      .replaceAll('\n', ' ')
      .replaceAll('\r', ' ')
      .replaceAll(',', ' ')
      .replaceAll('"', '\'')
      .trim();
}
