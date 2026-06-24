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

Future<List<UserRecord>> pesquisaUsers(
  List<UserRecord>? listaUsuarios,
  String? texto,
) async {
  if (listaUsuarios == null || texto == null || texto.trim().isEmpty) return [];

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

  // Filtra usuários que correspondem ao displayName ou email
  return listaUsuarios.where((user) {
    final displayName = user.displayName ?? '';
    final normalizedName = removeDiacritics(displayName.toLowerCase());

    final email = user.email ?? '';
    final normalizedEmail = removeDiacritics(email.toLowerCase());

    return normalizedName.contains(normalizedTexto) ||
        normalizedEmail.contains(normalizedTexto);
  }).toList();
}
