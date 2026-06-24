import 'package:flutter/material.dart';
import '/backend/backend.dart';
import '/backend/schema/structs/index.dart';
import '/backend/schema/enums/enums.dart';
import '/backend/api_requests/api_manager.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'flutter_flow/flutter_flow_util.dart';

class FFAppState extends ChangeNotifier {
  static FFAppState _instance = FFAppState._internal();

  factory FFAppState() {
    return _instance;
  }

  FFAppState._internal();

  static void reset() {
    _instance = FFAppState._internal();
  }

  Future initializePersistedState() async {}

  void update(VoidCallback callback) {
    callback();
    notifyListeners();
  }

  int _Menu = 0;
  int get Menu => _Menu;
  set Menu(int value) {
    _Menu = value;
  }

  bool _menulateralMinimo = true;
  bool get menulateralMinimo => _menulateralMinimo;
  set menulateralMinimo(bool value) {
    _menulateralMinimo = value;
  }
}
