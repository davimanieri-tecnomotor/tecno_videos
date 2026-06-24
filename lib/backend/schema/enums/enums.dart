import 'package:collection/collection.dart';

enum Redes {
  Instagram,
  TikTok,
  Youtube,
}

extension FFEnumExtensions<T extends Enum> on T {
  String serialize() => name;
}

extension FFEnumListExtensions<T extends Enum> on Iterable<T> {
  T? deserialize(String? value) =>
      firstWhereOrNull((e) => e.serialize() == value);
}

T? deserializeEnum<T>(String? value) {
  switch (T) {
    case (Redes):
      return Redes.values.deserialize(value) as T?;
    default:
      return null;
  }
}
