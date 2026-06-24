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

Future<List<VideoRecord>> pesquisaVideos(
  List<VideoRecord>? listaVideos,
  String? texto,
  List<UserRecord>? listaUsers,
) async {
  if (listaVideos == null || texto == null || texto.trim().isEmpty) return [];

  // Função para remover acentos
  String removeDiacritics(String str) {
    const withDiacritics =
        'ÀÁÂÃÄÅàáâãäåÈÉÊËèéêëÌÍÎÏìíîïÒÓÔÕÖØòóôõöøÙÚÛÜùúûüÇçÑñÝýÿ';
    const withoutDiacritics =
        'AAAAAAaaaaaaEEEEeeeeIIIIiiiiOOOOOOooooooUUUUuuuuCcNnYyy';
    for (int i = 0; i < withDiacritics.length; i++) {
      str = str.replaceAll(withDiacritics[i], withoutDiacritics[i]);
    }
    return str;
  }

  // Normaliza o texto buscado
  String normalizedTexto = removeDiacritics(texto.toLowerCase().trim());

  // Cria um mapa de usuários para acesso rápido
  final Map<DocumentReference, UserRecord> userMap = {
    for (var user in listaUsers ?? []) user.reference: user
  };

  // Filtra vídeos que correspondem ao tema OU ao nome do usuário
  return listaVideos.where((video) {
    // Verifica o tema
    final tema = video.tema ?? '';
    final normalizedTema = removeDiacritics(tema.toLowerCase());

    // Verifica o nome do usuário associado ao vídeo
    final user = userMap[video.user];
    final displayName = user?.displayName ?? '';
    final normalizedName = removeDiacritics(displayName.toLowerCase());

    return normalizedTema.contains(normalizedTexto) ||
        normalizedName.contains(normalizedTexto);
  }).toList();
}
