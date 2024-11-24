import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;

import 'config.dart';
import 'models.dart';

/// A failure worth showing to the user, with a readable message.
class ApiException implements Exception {
  final String message;
  const ApiException(this.message);
  @override
  String toString() => message;
}

abstract class RouteApi {
  Future<List<City>> cities();
  Future<RouteResult> route(String start, String end);
}

class HttpRouteApi implements RouteApi {
  final http.Client _client;
  final String _base;
  static const _timeout = Duration(seconds: 10);

  HttpRouteApi({http.Client? client, String base = apiBaseUrl})
      : _client = client ?? http.Client(),
        _base = base;

  @override
  Future<List<City>> cities() async {
    final body = await _send(() => _client.get(Uri.parse('$_base/cities')));
    return [for (final c in body as List) City.fromJson(c as Map<String, dynamic>)];
  }

  @override
  Future<RouteResult> route(String start, String end) async {
    final body = await _send(() => _client.post(
          Uri.parse('$_base/calculate-path'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({'startCity': start, 'endCity': end}),
        ));
    return RouteResult.fromJson(body as Map<String, dynamic>);
  }

  Future<Object?> _send(Future<http.Response> Function() request) async {
    final http.Response response;
    try {
      response = await request().timeout(_timeout);
    } on TimeoutException {
      throw const ApiException('The server took too long to answer. Is the backend running?');
    } on SocketException {
      throw ApiException("Can't reach the server at $_base. Is the backend running?");
    } on http.ClientException {
      throw ApiException("Can't reach the server at $_base. Is the backend running?");
    }
    final body = response.body.isEmpty ? null : jsonDecode(response.body);
    if (response.statusCode >= 400) {
      final message = body is Map && body['error'] is String ? body['error'] as String : 'Server error (${response.statusCode})';
      throw ApiException(message);
    }
    return body;
  }
}
