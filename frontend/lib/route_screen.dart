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

  // Picking the city that is already chosen unselects it.
  void _pick({String? start, String? end}) => setState(() {
        if (start != null) _start = start == _start ? null : start;
        if (end != null) _end = end == _end ? null : end;
        _result = null;
        _routeError = null;
      });

  void _tapCity(String name) {
    // Tapping a city that is already picked unselects it.
    if (name == _start || name == _end) {
      setState(() {
        if (name == _start) _start = null;
        if (name == _end) _end = null;
        _result = null;
        _routeError = null;
      });
      return;
    }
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
      appBar: AppBar(
        title: const Text('Shortest Route', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w700)),
        centerTitle: true,
        toolbarHeight: 48,
        scrolledUnderElevation: 0,
        surfaceTintColor: Colors.transparent,
      ),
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
        padding: const EdgeInsets.fromLTRB(12, 6, 12, 8),
        child: Column(children: [
          Row(children: [
            Expanded(
                child: _CityPicker(
                    key: const Key('start'), label: 'From', dot: Colors.green, names: names, value: _start, onChanged: (v) => _pick(start: v))),
            IconButton(
                tooltip: 'Swap',
                visualDensity: VisualDensity.compact,
                onPressed: _start == null && _end == null ? null : _swap,
                icon: const Icon(Icons.swap_horiz, size: 20)),
            Expanded(
                child: _CityPicker(
                    key: const Key('end'), label: 'To', dot: Colors.red, names: names, value: _end, onChanged: (v) => _pick(end: v))),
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
    final scheme = Theme.of(context).colorScheme;
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(top: 10),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: scheme.primary.withOpacity(0.35), width: 1.2),
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [scheme.primaryContainer, scheme.tertiaryContainer.withOpacity(0.7)],
        ),
        boxShadow: [BoxShadow(color: scheme.primary.withOpacity(0.12), blurRadius: 12, offset: const Offset(0, 4))],
      ),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(14, 10, 14, 12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(crossAxisAlignment: CrossAxisAlignment.baseline, textBaseline: TextBaseline.alphabetic, children: [
            Text('${result.distanceKm} km',
                key: const Key('distance'),
                style: text.headlineSmall?.copyWith(fontWeight: FontWeight.w800, color: scheme.onPrimaryContainer)),
            const SizedBox(width: 10),
            Text('${result.path.length - 1} road${result.path.length == 2 ? '' : 's'}',
                style: text.bodySmall?.copyWith(color: scheme.onPrimaryContainer.withOpacity(0.75))),
          ]),
          const SizedBox(height: 4),
          Text(result.path.join('  →  '),
              key: const Key('path'), style: text.bodyMedium?.copyWith(fontWeight: FontWeight.w500, color: scheme.onPrimaryContainer)),
        ]),
      ),
    );
  }
}

/// A city picker whose list opens below the field instead of covering it.
class _CityPicker extends StatefulWidget {
  final String label;
  final Color dot;
  final List<String> names;
  final String? value;
  final ValueChanged<String?> onChanged;
  const _CityPicker(
      {super.key, required this.label, required this.dot, required this.names, required this.value, required this.onChanged});

  @override
  State<_CityPicker> createState() => _CityPickerState();
}

class _CityPickerState extends State<_CityPicker> {
  late final _controller = TextEditingController(text: widget.value ?? '');

  @override
  void didUpdateWidget(_CityPicker old) {
    super.didUpdateWidget(old);
    // Keep the text in sync when the city changes from the map or the swap button.
    if (old.value != widget.value) _controller.text = widget.value ?? '';
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final border = OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide(color: scheme.outlineVariant));
    return DropdownMenu<String>(
      controller: _controller,
      initialSelection: widget.value,
      expandedInsets: EdgeInsets.zero,
      requestFocusOnTap: false,
      enableFilter: false,
      menuHeight: 360,
      label: Row(mainAxisSize: MainAxisSize.min, children: [
        Icon(Icons.circle, size: 10, color: widget.dot),
        const SizedBox(width: 4),
        Text(widget.label),
      ]),
      trailingIcon: const Icon(Icons.expand_more, size: 20),
      selectedTrailingIcon: const Icon(Icons.expand_less, size: 20),
      textStyle: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 14, fontWeight: FontWeight.w600),
      inputDecorationTheme: InputDecorationTheme(
        isDense: true,
        filled: true,
        fillColor: scheme.surfaceContainerHighest.withOpacity(0.5),
        contentPadding: const EdgeInsets.only(left: 10, top: 12, bottom: 12),
        border: border,
        enabledBorder: border,
        focusedBorder: border.copyWith(borderSide: BorderSide(color: scheme.primary, width: 1.5)),
      ),
      menuStyle: MenuStyle(
        shape: WidgetStatePropertyAll(RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
      ),
      dropdownMenuEntries: [
        for (final n in widget.names)
          DropdownMenuEntry(
            value: n,
            label: n,
            style: MenuItemButton.styleFrom(
              visualDensity: VisualDensity.compact,
              textStyle: const TextStyle(fontSize: 15, fontWeight: FontWeight.w500),
            ),
          ),
      ],
      onSelected: widget.onChanged,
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
