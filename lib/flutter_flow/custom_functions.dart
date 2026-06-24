import 'dart:convert';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import 'package:timeago/timeago.dart' as timeago;
import 'lat_lng.dart';
import 'place.dart';
import 'uploaded_file.dart';
import '/backend/backend.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '/backend/schema/structs/index.dart';
import '/backend/schema/enums/enums.dart';
import '/auth/firebase_auth/auth_util.dart';

String? horaDoDia(DateTime? hora) {
  // Faça uma função que se chama horaDoDia, ela deve receber um parametr5o do tipo DateTime, Ele irá pegar esse parâmetro e verificar se é de manhã, ou seja das 00hras até as 12hras, ou se é tarde, 12:00hras até 18hras, ou noite 18:00 hras até as 00hras. E deve retornar como string isso
  if (hora == null) {
    return null;
  }

  int hour = hora.hour;

  if (hour >= 0 && hour < 12) {
    return 'Bom dia';
  } else if (hour >= 12 && hour < 18) {
    return 'Boa tarde';
  } else {
    return 'Boa noite';
  }
}

int? metaMesStatus(List<VideoRecord>? videosenviados) {
  // eu irei te fornecer por parametro, uma lista de documentos, nela, um dos campos é data_envio, você deve ver quantos videos dessa lista, são do mês atual. e me retornar um inteiro com isso.
  if (videosenviados == null || videosenviados.isEmpty) {
    return 0;
  }

  DateTime now = DateTime.now();
  int count = 0;

  for (VideoRecord video in videosenviados) {
    if (video.dataEnvio?.month == now.month) {
      count++;
    }
  }

  return count;
}

double? barraProgresso(
  int? valorMaximo,
  int? valorAtual,
) {
  // Crie uma função que calcule a relação normalizada entre dois números. A função deve:  Receber dois parâmetros: 'valorMaximo' e 'valorAtual'. Retornar um número entre 0.1 e 1. Usar a fórmula: resultado = 0.1 + (0.9 * (valorAtual / valorMaximo)). Garantir que quando valorAtual for igual a valorMaximo, o resultado seja 1. O menor valor possível deve ser 0.1. Forneça o código da função em Python, incluindo comentários explicativos e alguns exemplos de uso.
  if (valorMaximo == null || valorAtual == null || valorMaximo == 0) {
    return null;
  }

  double resultado = 0.1 + (0.9 * (valorAtual / valorMaximo));

  if (resultado > 1.0) {
    resultado = 1.0;
  }

  return resultado;
}

int? videosNoPrazo(
  int? meta,
  List<VideoRecord>? videos,
) {
  // Eu quero que você pegue essa lista de vídeos, e olhe o campo data_envio, você deve fazer uma relação da meta, ou seja cada mês deve ter uma quantidade de igual ou superior de víodos na meta, e você deve verificar isso vendo quando os videos foram lançados
  if (meta == null || videos == null || videos.isEmpty) {
    return null;
  }

  Map<int, int> videosByMonth = {};

  for (var video in videos) {
    if (video.hasDataEnvio()) {
      int month = video.dataEnvio!.month;
      videosByMonth[month] = (videosByMonth[month] ?? 0) + 1;
    }
  }

  int count = 0;
  videosByMonth.forEach((month, videoCount) {
    if (videoCount >= meta) {
      count++;
    }
  });

  return count;
}

int? qntdMesesVideos(List<VideoRecord>? videos) {
  // eu irei te passar uma lista de documentos do tipo video e neles contem um campo que se chama data_envio. Você deve verificar em quantos meses diferentes possue pelo menos UM VIDEOs
  if (videos == null || videos.isEmpty) {
    return null;
  }

  Set<int> months = {};
  for (var video in videos) {
    if (video.hasDataEnvio()) {
      months.add(video.dataEnvio!.month);
    }
  }

  return months.length;
}

int? decimalEmPorcentagem(double? decimal) {
  // eu quero transformar decimal em porcentage, por exemplo se 0.55 em 55, ou 0.05 em 5
  if (decimal == null) {
    return null;
  }

  int percentage = (decimal * 100).round();
  return percentage;
}

List<String>? metasPendentes(
  List<VideoRecord>? videos,
  UserRecord? user,
) {
  if (videos == null ||
      user == null ||
      user.meta == null ||
      user.createdTime == null) {
    return null;
  }

  final int meta = user.meta!;
  final DateTime criacao = user.createdTime!;
  final DateTime agora = DateTime.now();

  // Começa no mês seguinte à criação da conta (pula o primeiro mês)
  DateTime inicio = DateTime(criacao.year, criacao.month + 1);

  // Lista com todos os meses desde o início até agora
  final List<DateTime> todosMeses = [];
  while (inicio.isBefore(DateTime(agora.year, agora.month + 1))) {
    todosMeses.add(inicio);
    inicio = DateTime(inicio.year, inicio.month + 1);
  }

  // Contar quantos vídeos foram enviados por mês
  final Map<String, int> contagemPorMes = {};

  for (final video in videos) {
    if (!video.hasDataEnvio()) continue;
    final data = video.dataEnvio!;
    final chave = DateFormat('MM-yyyy').format(data);
    contagemPorMes[chave] = (contagemPorMes[chave] ?? 0) + 1;
  }

  // Verificar meses com entrega abaixo da meta
  final List<String> mesesPendentes = [];

  for (final mes in todosMeses) {
    final chave = DateFormat('MM-yyyy').format(mes);
    final enviados = contagemPorMes[chave] ?? 0;

    if (enviados < meta) {
      final nomeMes = DateFormat('MMMM', 'pt_BR').format(mes);
      mesesPendentes.add(
          '$nomeMes - ${mes.year} ($enviados vídeo${enviados == 1 ? '' : 's'} enviado${enviados == 1 ? '' : 's'})');
    }
  }

  return mesesPendentes;
}

String? identificadorMes(DateTime? data) {
  // Faça uma função na qual eu forneça a data de hoje e você retorne em String o mês: Janeiro, Fevereiro, março etc...
  if (data == null) {
    return null;
  }

  String mes = DateFormat('MMMM', 'pt_BR').format(data);
  return mes;
}

String? ultimoLogin(DateTime data) {
  final DateTime now = DateTime.now();
  final Duration difference = now.difference(data);
  final int days = difference.inDays;

  if (days == 0) {
    return 'Hoje'; // Return "today" if the last login was today
  } else {
    return days.toString(); // Return the number of days since the last login
  }
}

List<String> retornaMesesGrafico() {
  // Faça uma função ue retorne todos os meses do ano
  return [
    'Jan',
    'Fev',
    'Mar',
    'Abr',
    'Mai',
    'Jun',
    'Jul',
    'Ago',
    'Set',
    'Out',
    'Nov',
    'Dez'
  ];
}

List<int> retornaVideosGrafico(List<VideoRecord> listaVideos) {
  // Você irá receber uma lista do tipo Video, é uma lista de documento e nessa lista vc deve extrair os campos: data_envio.Eu quero que voc~e retorne uma lista em que cada index deve retornar q quantidade vde vídeos que foram enviados no mês( do ano atual, se nçao tiver nada coloque zero
  List<int> videosPorMes =
      List.filled(12, 0); // Inicializa a lista com 12 zeros
  DateTime agora = DateTime.now();

  for (var video in listaVideos) {
    if (video.hasDataEnvio()) {
      DateTime dataEnvio = video.dataEnvio!;
      if (dataEnvio.year == agora.year) {
        videosPorMes[dataEnvio.month -
            1]++; // Incrementa o contador do mês correspondente
      }
    }
  }

  return videosPorMes;
}

String? transformaVideoLink(String? link) {
  // faça uma função que irá receber um link em formato e string e irá retornar em formato de videoPath
  if (link == null || link.isEmpty) {
    return null;
  }
  // Assuming videoPath is the desired format, we can modify the link as needed.
  String videoPath = '$link';
  return videoPath;
}

String? pegaNome(String? nome) {
  // faça uma função que irá receber um nome qualquer e você deve pegar o primeiro antes do espaço, caso não tenha espaço não faça nada. Depois retorne
  if (nome != null && nome.contains(' ')) {
    return nome.split(' ')[0];
  }
  return null;
}

String? mandarMensagem(
  String? nome,
  String? telefone,
  String? senha,
  String? email,
) {
  if ([nome, telefone, senha, email].any((v) => v == null)) return null;

  final primeiroNome = nome!.split(' ').first;
  final hora = DateTime.now().hour;

  String saudacao;
  if (hora < 12) {
    saudacao = 'Bom dia';
  } else if (hora < 18) {
    saudacao = 'Boa tarde';
  } else {
    saudacao = 'Boa noite';
  }

  final telefoneFormatado = telefone!.replaceAll(RegExp(r'\D'), '');
  if (telefoneFormatado.length < 10 || telefoneFormatado.length > 11)
    return null;

  final mensagem = '''
$saudacao, $primeiroNome! 
Tudo certo? Aqui estão seus dados de acesso para a plataforma de vídeo:

*Email:* $email  
*Senha:* $senha  

Você pode acessar a plataforma por aqui:  
https://tevideos.flutterflow.app/login

Se tiver alguma dúvida pode acompanhar o tutorial:
https://www.youtube.com/watch?v=GN-YvO5zyzg

Qualquer coisa, é só chamar.
''';

  final mensagemCodificada = Uri.encodeComponent(mensagem);
  return 'https://wa.me/55$telefoneFormatado?text=$mensagemCodificada';
}

List<String>? retornaMesesGraficoAbreviado() {
  // Faça uma funlçao que retorne o nome de  quatro meses, em protgues e abreviado, o ultimo sempre deve ser o mês atual, e os primeiro tres deve ser os primeiro tres meses antes
  DateTime now = DateTime.now();
  List<String> mesesAbreviados = [
    DateFormat('MMM', 'pt_BR').format(DateTime(now.year, now.month - 3)),
    DateFormat('MMM', 'pt_BR').format(DateTime(now.year, now.month - 2)),
    DateFormat('MMM', 'pt_BR').format(DateTime(now.year, now.month - 1)),
    DateFormat('MMM', 'pt_BR').format(now),
  ];
  return mesesAbreviados;
}

List<int>? retornaVideoGraficoAbreviado(List<VideoRecord>? videos) {
  // Você receberá uma lista de documentos do tipo Video, cada um com o campo data_envio. Retorne uma lista com 4 números inteiros representando a quantidade de vídeos enviados no mês atual e nos 3 anteriores (com base no ano atual), na ordem: mês atual, -1, -2, -3. Se não houver envios em algum mês, retorne 0 na posição correspondente.
  final now = DateTime.now();
  final currentYear = now.year;
  final currentMonth = now.month;

  List<int> videoCounts = [0, 0, 0, 0]; // [M-3, M-2, M-1, M atual]

  if (videos == null) return videoCounts;

  for (var video in videos) {
    if (video.hasDataEnvio()) {
      final dataEnvio = video.dataEnvio!;
      if (dataEnvio.year == currentYear) {
        final monthDiff = currentMonth - dataEnvio.month;
        if (monthDiff >= 0 && monthDiff < 4) {
          // Invertemos o índice para que o mês atual vá para o final
          final index = 3 - monthDiff;
          videoCounts[index]++;
        }
      }
    }
  }

  return videoCounts;
}

bool? verificaMetaGrafico(List<int>? listaVideos) {
  // voce receberá uma lista de numeros inteiros, se todos os numeros forem igual ou menor que 0, então retorne false, senão retorne true
  if (listaVideos == null || listaVideos.isEmpty) {
    return false;
  }
  for (int numero in listaVideos) {
    if (numero > 0) {
      return true;
    }
  }
  return false;
}

List<UserRecord>? metasPendentesGeral(
  List<UserRecord>? listaUsuarios,
  List<VideoRecord>? listaVideos,
) {
  if (listaUsuarios == null || listaVideos == null) return [];

  final now = DateTime.now();

  // Organiza os vídeos por usuário para facilitar a busca
  final Map<String, List<VideoRecord>> videosPorUsuario = {};
  for (var video in listaVideos) {
    if (video.user == null || !video.hasDataEnvio()) continue;
    final userId = video.user!.id;
    videosPorUsuario.putIfAbsent(userId, () => []).add(video);
  }

  List<UserRecord> usuariosComMetaPendente = [];

  for (var user in listaUsuarios) {
    if (user.meta == null || user.meta! <= 0 || user.createdTime == null)
      continue;

    final userId = user.reference.id;
    final dataCriacao = user.createdTime!;
    final videosDoUsuario = videosPorUsuario[userId] ?? [];

    // Calcula quantos meses se passaram desde a criação (excluindo o primeiro mês)
    final diffTotalMeses =
        (now.year - dataCriacao.year) * 12 + (now.month - dataCriacao.month);
    final mesesConsiderados = diffTotalMeses > 0 ? diffTotalMeses : 0;

    // Meta total a ser atingida
    final metaTotalEsperada = user.meta! * mesesConsiderados;

    // Contar todos os vídeos enviados após o primeiro mês
    int totalEnvios = 0;
    for (var video in videosDoUsuario) {
      final data = video.dataEnvio!;
      final diffMesesDesdeCriacao = (data.year - dataCriacao.year) * 12 +
          (data.month - dataCriacao.month);
      if (diffMesesDesdeCriacao > 0) {
        totalEnvios++;
      }
    }

    if (totalEnvios < metaTotalEsperada) {
      usuariosComMetaPendente.add(user);
    }
  }

  return usuariosComMetaPendente;
}

int? inverterIndex(
  int? total,
  int? index,
) {
  //   // Faça uma  função que irá receber um total de index, por exemplo o número 14, isso significa que possue 14 index,e ai você recera o index atual, que poderia ser por exemplo 0, entretantom você deve inverter esse numero para 14, certo? como é uma lista, você deve també sempre fazer +1, pois isso irá aparecer, e ficar como zero fica esquisito
  if (total == null || index == null)
    return null; // Verifica se os valores são nulos
  return total - index - 1; // Inverte o índice e ajusta para a lista
}

List<ProdutosRecord> retornaProdutos(
  List<ProdutosRecord> listaProdutos,
  List<DocumentReference> listaReferenciasProdutos,
) {
  return listaProdutos
      .where((produto) => listaReferenciasProdutos.contains(produto.reference))
      .toList();
}

List<ProdutosRecord> retornaProdutosQueNaoTem(
  List<ProdutosRecord> listaProdutos,
  List<DocumentReference> listaReferenciasProdutos,
) {
  final referenciasSet = listaReferenciasProdutos.toSet();

  return listaProdutos
      .where((produto) => !referenciasSet.contains(produto.reference))
      .toList();
}

String? totalPreoProdutos(List<ProdutosRecord>? produtos) {
  if (produtos == null || produtos.isEmpty) {
    return 'O valor total dos produtos é: R\$0,00';
  }

  double total =
      produtos.fold(0.0, (soma, produto) => soma + (produto.valor ?? 0.0));

  final valorFormatado =
      NumberFormat.currency(locale: 'pt_BR', symbol: 'R\$').format(total);

  return 'O valor total dos produtos é: $valorFormatado';
}

String? totalPreoReceita(List<ReceitaParceirosRecord>? produtos) {
  if (produtos == null || produtos.isEmpty) {
    return 'O valor total dos produtos é: R\$0,00';
  }

  double total =
      produtos.fold(0.0, (soma, produto) => soma + (produto.preco ?? 0.0));

  final valorFormatado =
      NumberFormat.currency(locale: 'pt_BR', symbol: 'R\$').format(total);

  return 'O valor total dos produtos é: $valorFormatado';
}

DateTime? dataLimiteCalendario() {
  final hoje = DateTime.now();
  return DateTime(hoje.year + 1, hoje.month, hoje.day);
}

VideoRecord? retornaVideoProgramado(List<VideoRecord>? listaHistorico) {
  if (listaHistorico == null || listaHistorico.isEmpty) {
    return null;
  }

  final hoje = DateTime.now();

  // Filtra vídeos com data_programada preenchida e ANTERIOR a hoje
  final anteriores = listaHistorico
      .where((video) =>
          video.dataProgramada != null &&
          video.dataProgramada!
              .isBefore(DateTime(hoje.year, hoje.month, hoje.day)))
      .toList();

  if (anteriores.isEmpty) {
    return null;
  }

  // Ordena pela data_programada mais recente (mais próxima de hoje)
  anteriores.sort((a, b) => b.dataProgramada!.compareTo(a.dataProgramada!));

  return anteriores.first;
}

DateTime? dataFinalTicktet(
  DateTime? dataHoje,
  int? tempo,
) {
  //
  if (dataHoje == null || tempo == null) return null;

  // Adiciona a quantidade de meses à data
  final novaData = DateTime(
    dataHoje.year,
    dataHoje.month + tempo,
    dataHoje.day,
  );

  return novaData;
}
