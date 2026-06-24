import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/foundation.dart';

Future initFirebase() async {
  if (kIsWeb) {
    await Firebase.initializeApp(
        options: FirebaseOptions(
            apiKey: "AIzaSyBa3g2qf2m7tu2skhFKZ6H58F03BtP5vUE",
            authDomain: "texstetsadf-gs1r7g.firebaseapp.com",
            projectId: "texstetsadf-gs1r7g",
            storageBucket: "texstetsadf-gs1r7g.firebasestorage.app",
            messagingSenderId: "981085835366",
            appId: "1:981085835366:web:a1a70aaca6e90bd09adda7"));
  } else {
    await Firebase.initializeApp();
  }
}
