import 'package:flutter/material.dart';

import 'api.dart';
import 'models.dart';
import 'route_map.dart';

class RouteScreen extends StatefulWidget {
  final RouteApi api;
  final bool showMapTiles;
  const RouteScreen({super.key, required this.api, this.showMapTiles = true});

  @override
  State<RouteScreen> createState() => _RouteScreenState();
}

class _RouteScreenState extends State<RouteScreen> {
  List<City>? _cities;
  String? _loadError;
  String? _start;
  String? _end;
  RouteResult? _result;
  String? _routeError;
  bool _finding = false;

  @override
  void initState() {
    super.initState();
    _loadCities();
  }

  Future<void> _loadCities() async {
    setState(() => _loadError = null);
    try {
      final cities = await widget.api.cities();
      setState(() => _cities = cities);
    } on ApiException catch (e) {
      setState(() => _loadError = e.message);
    }
  }

  Future<void> _findRoute() async {
    final start = _start, end = _end;
    if (start == null || end == null) return;
    setState(() {
      _finding = true;
      _routeError = null;
    });
    try {
      final result = await widget.api.route(start, end);
      setState(() => _result = result);
    } on ApiException catch (e) {
      setState(() => _routeError = e.message);
    } finally {
      if (mounted) setState(() => _finding = false);
    }
  }

  void _pick({String? start, String? end}) => setState(() {
        if (start != null) _start = start;
        if (end != null) _end = end;
        _result = null;
        _routeError = null;
      });

  void _tapCity(String name) {
    if (_start == null || (_start != null && _end != null)) {
      setState(() {
        _start = name;
        _end = null;
        _result = null;
      });
    } else if (name != _start) {
      _pick(end: name);
    }
  }

  void _swap() => setState(() {
        final s = _start;
        _start = _end;
        _end = s;
        _result = null;
      });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Shortest Route'), centerTitle: true),
      body: SafeArea(child: _body(context)),
    );
  }

  Widget _body(BuildContext context) {
    final cities = _cities;
    if (_loadError != null) {
      return _Message(
        icon: Icons.cloud_off,
        text: _loadError!,
        action: FilledButton.icon(onPressed: _loadCities, icon: const Icon(Icons.refresh), label: const Text('Retry')),
      );
    }
    if (cities == null) return const Center(child: CircularProgressIndicator());

    final names = [for (final c in cities) c.name];
    final canFind = _start != null && _end != null && !_finding;
    return Column(children: [
      Padding(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
        child: Column(children: [
          Row(children: [
            Expanded(child: _CityPicker(key: const Key('start'), label: 'From', names: names, value: _start, onChanged: (v) => _pick(start: v))),
            IconButton(tooltip: 'Swap', onPressed: _start == null && _end == null ? null : _swap, icon: const Icon(Icons.swap_horiz)),
            Expanded(child: _CityPicker(key: const Key('end'), label: 'To', names: names, value: _end, onChanged: (v) => _pick(end: v))),
          ]),
          const SizedBox(height: 10),
          SizedBox(
            width: double.infinity,
            child: FilledButton.icon(
              onPressed: canFind ? _findRoute : null,
              icon: _finding
                  ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2))
                  : const Icon(Icons.alt_route),
              label: const Text('Find shortest route'),
            ),
          ),
          _resultView(context),
        ]),
      ),
      Expanded(
        child: RouteMap(
          cities: cities,
          route: _result?.path ?? const [],
          start: _start,
          end: _end,
          onCityTap: _tapCity,
          showTiles: widget.showMapTiles,
        ),
      ),
    ]);
  }

  Widget _resultView(BuildContext context) {
    final text = Theme.of(context).textTheme;
    if (_routeError != null) {
      return Padding(
        padding: const EdgeInsets.only(top: 10),
        child: Text(_routeError!, style: text.bodyMedium?.copyWith(color: Theme.of(context).colorScheme.error)),
      );
    }
    final result = _result;
    if (result == null) {
      return Padding(
        padding: const EdgeInsets.only(top: 10),
        child: Text('Pick two cities, or tap them on the map.', style: text.bodySmall),
      );
    }
    if (!result.found) {
      return Padding(
        padding: const EdgeInsets.only(top: 10),
        child: Text('There is no road route from $_start to $_end.', style: text.bodyMedium),
      );
    }
    return Card(
      margin: const EdgeInsets.only(top: 10),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('${result.distanceKm} km', key: const Key('distance'), style: text.headlineSmall?.copyWith(fontWeight: FontWeight.bold)),
          Text('${result.path.length - 1} road${result.path.length == 2 ? '' : 's'}', style: text.bodySmall),
          const SizedBox(height: 6),
          Text(result.path.join('  →  '), key: const Key('path'), style: text.bodyMedium),
        ]),
      ),
    );
  }
}

class _CityPicker extends StatelessWidget {
  final String label;
  final List<String> names;
  final String? value;
  final ValueChanged<String?> onChanged;
  const _CityPicker({super.key, required this.label, required this.names, required this.value, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return DropdownButtonFormField<String>(
      value: value,
      isExpanded: true,
      decoration: InputDecoration(labelText: label, border: const OutlineInputBorder(), isDense: true),
      items: [for (final n in names) DropdownMenuItem(value: n, child: Text(n, overflow: TextOverflow.ellipsis))],
      onChanged: onChanged,
    );
  }
}

class _Message extends StatelessWidget {
  final IconData icon;
  final String text;
  final Widget action;
  const _Message({required this.icon, required this.text, required this.action});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Icon(icon, size: 48, color: Theme.of(context).colorScheme.outline),
          const SizedBox(height: 12),
          Text(text, textAlign: TextAlign.center),
          const SizedBox(height: 16),
          action,
        ]),
      ),
    );
  }
}
