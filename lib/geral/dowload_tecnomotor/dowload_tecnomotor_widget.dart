import '/flutter_flow/flutter_flow_theme.dart';
import '/flutter_flow/flutter_flow_util.dart';
import '/flutter_flow/flutter_flow_widgets.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lottie/lottie.dart';
import 'package:provider/provider.dart';
import 'dowload_tecnomotor_model.dart';
export 'dowload_tecnomotor_model.dart';

class DowloadTecnomotorWidget extends StatefulWidget {
  const DowloadTecnomotorWidget({super.key});

  @override
  State<DowloadTecnomotorWidget> createState() =>
      _DowloadTecnomotorWidgetState();
}

class _DowloadTecnomotorWidgetState extends State<DowloadTecnomotorWidget> {
  late DowloadTecnomotorModel _model;

  @override
  void setState(VoidCallback callback) {
    super.setState(callback);
    _model.onUpdate();
  }

  @override
  void initState() {
    super.initState();
    _model = createModel(context, () => DowloadTecnomotorModel());

    WidgetsBinding.instance.addPostFrameCallback((_) => safeSetState(() {}));
  }

  @override
  void dispose() {
    _model.maybeDispose();

    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Lottie.asset(
      'assets/jsons/tecnomotor_spinner.json',
      width: 333.6,
      height: 216.0,
      fit: BoxFit.cover,
      animate: true,
    );
  }
}
