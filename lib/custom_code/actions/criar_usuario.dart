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

// Importações específicas para Firebase
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'dart:convert';

// Função assíncrona para criar um novo usuário
Future<String> criarUsuario(
  String nome,
  String email,
  String senha,
  String doc,
  String photoUrl,
  String phoneNumber,
  String nivelAcesso,
  String observacao,
  int meta,
  String contrato,
  List<String> especialidades,
  List<String> tipoUser,
) async {
  DateTime createdTime = DateTime.now();

  FirebaseApp? existingApp;
  try {
    existingApp = Firebase.app(doc);
  } catch (e) {
    existingApp = null;
  }

  FirebaseApp app = existingApp ??
      await Firebase.initializeApp(
        name: doc,
        options: Firebase.app().options,
      );

  try {
    UserCredential userCredential = await FirebaseAuth.instanceFor(app: app)
        .createUserWithEmailAndPassword(email: email, password: senha);

    String? uid = userCredential.user?.uid;

    if (uid != null) {
      final usersRef = FirebaseFirestore.instance.collection('User');

      Map<String, dynamic> userFields = {
        'uid': uid,
        'email': email,
        'display_name': nome,
        'photo_url': photoUrl,
        'phone_number': phoneNumber,
        'created_time': createdTime,
        'ultimo_login': createdTime,
        'nivel_acesso': nivelAcesso,
        'observacao': observacao,
        'meta': meta,
        'contrato': contrato,
        'especialidades': especialidades,
        'tipo_user': tipoUser,
        'status': true,
      };

      await usersRef.doc(uid).set(userFields);
      return 'Usuário criado com sucesso.';
    } else {
      return 'Erro ao criar o usuário, UID não gerado.';
    }
  } on FirebaseAuthException catch (e) {
    String errorMessage =
        'Erro ao criar usuário: ${e.code}. Detalhes: ${e.message}';
    if (e.code == 'network-request-failed') {
      errorMessage += ' Não foi possível estabelecer conexão com o firebase';
    } else if (e.code == 'email-already-in-use') {
      errorMessage += ' O endereço de e-mail já está em uso.';
    } else if (e.code == 'weak-password') {
      errorMessage += ' A senha fornecida é muito fraca.';
    }
    return errorMessage;
  } catch (e) {
    return 'Erro desconhecido: ${e.toString()}';
  }
}
// Set your action name, define your arguments and return parameter,
// and then add the boilerplate code using the green button on the right!
