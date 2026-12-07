"use client";

import { useEffect, useRef, useState } from "react";
import { isMultiCategory, placeCategoryBackground, placeCategoryStyle } from "./category-colors.mjs";
import { categoryIconSvg } from "./category-icons.mjs";
import { DEFAULT_LANGUAGE, localize, uiText } from "./i18n.mjs";
import { useSiteLanguageState } from "./site-language";
import { entryKind, eventMarkerPosition, eventPopupView, upcomingEvents } from "./event-utils.mjs";
import { syncMarkerSelection } from "./marker-selection.mjs";
import { markerIconView } from "./marker-icon.mjs";
import { spreadOffsets } from "./marker-spread.mjs";
import { loadPlaceDetail } from "./place-data.mjs";
import { CATEGORIES, categorySummary, filterPlaces, isVerified, listingReferences } from "./place-index.mjs";
import PlacePortal from "./place-portal";
import { placePopup } from "./place-portal.mjs";
import { labelsOverlap, mergeRoadSegments, placeRoadLabel, roadLabel } from "./road-label.mjs";
import {
  getSavedPlaceIds,
  isOfflineSupported,
  isSharedMapReady,
  registerServiceWorker,
  removePlaceOffline,
  removeSharedMap,
  savePlaceOffline,
  saveSharedMap,
  updateSharedMap,
} from "./offline.mjs";
import {
  FCP_MAX_BOUNDS,
  FCP_VIEW_BOUNDS,
  MAX_ZOOM,
  MIN_ZOOM,
  TOURIST_MAP_STYLE,
  labelTier,
  shouldShowLabels,
} from "./map-view.mjs";

// Primary category first, then any secondary ones ("Naturaleza · Hospedaje").
function markerTitle(attraction, language) {
  const summary = categorySummary(attraction, language);
  const name = localize(attraction.name, language);
  return summary ? `${name} — ${summary}` : name;
}

function showPortal() {
  const portal = document.getElementById("place-portal");
  portal?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  portal?.focus({ preventScroll: true });
}

// Calendar glyph shared by the events layer toggle and the event map markers.
const EVENT_MARKER_ICON =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';

// Lightweight event popup: name, when/where, and a jump to the directory place
// when the venue matches one. Full details live on /eventos.
function eventPopupContent(event, placesById, language, onVenueClick) {
  const view = eventPopupView(event, language, placesById);
  const ui = uiText(language);
  const root = document.createElement("div");
  root.className = "place-popup";
  root.lang = language;
  const name = document.createElement("p");
  name.className = "place-popup__name";
  name.textContent = view.name;
  const when = document.createElement("p");
  when.className = "place-popup__meta";
  when.textContent = `${ui.eventPopupWhen}: ${view.when}`;
  const venue = document.createElement("p");
  venue.className = "place-popup__meta";
  venue.textContent = `${ui.eventPopupVenue}: ${view.venue.name ?? "—"}`;
  root.append(name, when, venue);
  // Link to the event's own detail card: /eventos#<id> lands with the entry
  // open (the page reads the hash). Bilingual via the CSS l10n gate — UI_TEXT
  // parity is pinned, so no new keys.
  const detail = document.createElement("a");
  detail.href = `/eventos#${event.id}`;
  detail.className = "place-popup__details";
  const detailEs = document.createElement("span");
  detailEs.className = "l10n-es";
  detailEs.textContent = "Ver evento";
  const detailEn = document.createElement("span");
  detailEn.className = "l10n-en";
  detailEn.textContent = "View event";
  detail.append(detailEs, detailEn);
  root.append(detail);
  if (view.venue.href) {
    const place = document.createElement("button");
    place.type = "button";
    place.className = "place-popup__details";
    place.textContent = ui.eventPopupPlace;
    place.addEventListener("click", () => onVenueClick(view.venue.placeId));
    root.append(place);
  }
  return root;
}

// Lightweight marker popup: name, category chip and status only; full details live in the portal.
function popupContent(attraction, language) {
  const view = placePopup(attraction, language);
  const root = document.createElement("div");
  root.className = "place-popup";
  root.lang = language;
  const name = document.createElement("p");
  name.className = "place-popup__name";
  name.textContent = view.name;
  const meta = document.createElement("p");
  meta.className = "place-popup__meta";
  if (view.category) {
    const chip = document.createElement("span");
    chip.className = "category-chip";
    chip.style.background = placeCategoryBackground(attraction);
    const icon = document.createElement("span");
    icon.className = "category-chip__icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = categoryIconSvg(attraction?.category, { size: 14 });
    const label = document.createElement("span");
    label.className = "category-chip__label";
    label.textContent = view.category;
    chip.append(icon, label);
    meta.append(chip);
  }
  const badge = document.createElement("span");
  badge.className = `status-badge status-badge--${view.status}`;
  badge.textContent = view.statusLabel;
  meta.append(badge);
  const hint = document.createElement("p");
  hint.className = "place-popup__hint";
  hint.textContent = view.hint;
  const details = document.createElement("button");
  details.type = "button";
  details.className = "place-popup__details";
  details.textContent = view.detailsLabel;
  details.addEventListener("click", showPortal);
  root.append(name, meta, hint, details);
  return root;
}

export default function HighwayMap({ placesIndex, events = [], children }) {
  const container = useRef(null);
  const attractionLayer = useRef(null);
  const eventLayer = useRef(null);
  const resetButton = useRef(null);
  const selectedCategory = useRef("all");
  const selectedSearch = useRef("");
  const selectedLanguage = useRef(DEFAULT_LANGUAGE);
  const selectedPlace = useRef(null);
  const pendingFocus = useRef(null);
  const mapActiveRef = useRef(false);
  // The offline management panel is a collapsed disclosure by default; the
  // quickbar "manage" link opens it after the anchor jump.
  const offlineDetailsRef = useRef(null);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [ctaMessage, setCtaMessage] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  // Language state lives in the layout-level provider (the nav toggle owns it);
  // this component follows it and still mirrors it into selectedLanguage for
  // the imperative Leaflet code below.
  const { language } = useSiteLanguageState();
  const [error, setError] = useState(false);
  // places holds the lightweight index (marker fields only); detail holds the selected place
  // merged with its lazily fetched detail file.
  const places = placesIndex;
  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState(false);
  const [offlineStatus, setOfflineStatus] = useState("idle");
  const [offlineProgress, setOfflineProgress] = useState({ current: 0, total: 0 });
  const [savedPlaceIds, setSavedPlaceIds] = useState([]);
  const [isOnline, setIsOnline] = useState(true);
  const [mapActive, setMapActive] = useState(false);
  // The tap-to-activate scroll-trap guard only exists under 48rem; on desktop
  // the map is interactive from the start (dragging was never re-enabled there
  // because the overlay that flips mapActive is display:none ≥48rem).
  const [desktopMap, setDesktopMap] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 48rem)");
    const sync = () => setDesktopMap(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const [showEvents, setShowEvents] = useState(true);
  const showEventsRef = useRef(true);
  const text = uiText(language);
  const references = listingReferences(placesIndex);
  const filteredReferences =
    category === "all"
      ? references
      : references.filter(
          (p) =>
            p.category === category ||
            (p.secondaryCategories || []).includes(category)
        );
  const noResults = search.trim() !== "" && filterPlaces(places, category, search).length === 0;
  const selectedPlaceView = detail ?? places.find(({ id }) => id === selectedId) ?? null;

  useEffect(() => {
    if (!isOfflineSupported()) {
      setOfflineStatus("unsupported");
      return;
    }
    registerServiceWorker();
    setSavedPlaceIds(getSavedPlaceIds());
    isSharedMapReady().then((ready) => {
      setOfflineStatus(ready ? "ready" : "idle");
    });

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setIsOnline(false);
    }
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  async function handleSaveSharedMap() {
    if (!isOfflineSupported()) return;
    setOfflineStatus("preparing");
    setOfflineProgress({ current: 0, total: 0 });
    try {
      await saveSharedMap({
        onProgress: (p) => setOfflineProgress(p),
      });
      setOfflineStatus("ready");
    } catch (err) {
      console.warn("Failed to save offline map:", err);
      setOfflineStatus("failed");
    }
  }

  async function handleUpdateSharedMap() {
    if (!isOfflineSupported()) return;
    setOfflineStatus("updating");
    setOfflineProgress({ current: 0, total: 0 });
    try {
      await updateSharedMap({
        onProgress: (p) => setOfflineProgress(p),
      });
      setOfflineStatus("ready");
    } catch (err) {
      console.warn("Failed to update offline map:", err);
      setOfflineStatus("failed");
    }
  }

  async function handleRemoveSharedMap() {
    if (!isOfflineSupported()) return;
    await removeSharedMap();
    setOfflineStatus("idle");
  }

  async function handleToggleSavePlace(id) {
    if (!isOfflineSupported()) return;
    const currentlySaved = savedPlaceIds.includes(id);
    if (currentlySaved) {
      await removePlaceOffline(id);
      setSavedPlaceIds(getSavedPlaceIds());
    } else {
      const placeData = detail?.id === id ? detail : null;
      await savePlaceOffline(id, { placeData });
      setSavedPlaceIds(getSavedPlaceIds());
    }
  }

  async function handleRemoveSavedPlace(id) {
    if (!isOfflineSupported()) return;
    await removePlaceOffline(id);
    setSavedPlaceIds(getSavedPlaceIds());
  }

  function offlineStatusLabel() {
    switch (offlineStatus) {
      case "unsupported":
        return text.offlineStatusNotSupported;
      case "preparing":
        return text.offlineStatusPreparing
          .replace("{current}", String(offlineProgress.current))
          .replace("{total}", String(offlineProgress.total));
      case "updating":
        return text.offlineStatusUpdating
          .replace("{current}", String(offlineProgress.current))
          .replace("{total}", String(offlineProgress.total));
      case "ready":
        return text.offlineStatusReady;
      case "failed":
        return text.offlineStatusFailed;
      default:
        return text.offlineStatusIdle;
    }
  }

  const savedPlacesList = places.filter((p) => savedPlaceIds.includes(p.id));

  // Clears the selected place when it drops out of the active category + search results.
  function applyFilters(nextCategory, nextSearch) {
    const categoryChanged = nextCategory !== selectedCategory.current;
    selectedCategory.current = nextCategory;
    selectedSearch.current = nextSearch;
    setCategory(nextCategory);
    setSearch(nextSearch);
    const filtered = filterPlaces(places, nextCategory, nextSearch);
    if (!filtered.some((place) => place.id === selectedPlace.current)) {
      setSelectedId(null);
    }
    // Reveal the filter's effect (user directive): on a category change,
    // unlock the tap-to-activate guard so the map is immediately pannable and
    // the user can explore the filtered markers themselves. NO automatic
    // pan/zoom: a category's results can span the whole region (Muyil to
    // Tihosuco to Tumben), and any auto-framing lands on irrelevant
    // in-between locations. The list below + the user's own pan do the rest.
    if (categoryChanged && nextCategory !== "all") {
      setMapActive(true);
    }
  }

    function focusMarker(current, id) {
    const marker = current.markers.get(id);
    if (!marker) return;
    current.group.addLayer(marker);
    current.map.setView(marker.getLatLng(), Math.max(current.map.getZoom(), 13));
    marker.openPopup();
    marker.getElement()?.focus({ preventScroll: true });
    container.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function focusListing(id) {
    if (!references.some((place) => place.id === id)) return;
    applyFilters("all", "");
    pendingFocus.current = id;
    setSelectedId(id);
    if (attractionLayer.current && category === "all" && search === "") {
      focusMarker(attractionLayer.current, id);
      pendingFocus.current = null;
    }
  }

  useEffect(() => {
    document.documentElement.lang = language;
    selectedLanguage.current = language;
    if (resetButton.current) resetButton.current.textContent = uiText(language).resetView;
    const current = attractionLayer.current;
    if (!current) return;
    for (const attraction of places) {
      const marker = current.markers.get(attraction.id);
      const title = markerTitle(attraction, language);
      marker.options.title = title;
      marker.getElement()?.setAttribute("title", title);
      marker.getElement()?.setAttribute("aria-label", title);
      if (marker.isPopupOpen()) marker.getPopup().update();
    }
    const layer = eventLayer.current;
    if (layer) {
      for (const { event, marker } of layer.entries) {
        const title = localize(event.title, language);
        marker.options.title = title;
        marker.getElement()?.setAttribute("title", title);
        marker.getElement()?.setAttribute("aria-label", title);
        if (marker.isPopupOpen()) marker.getPopup().update();
      }
    }
  }, [language, places]);

  useEffect(() => {
    const current = attractionLayer.current;
    if (!current) return;
    current.group.clearLayers();
    for (const attraction of filterPlaces(places, category, search)) {
      current.group.addLayer(current.markers.get(attraction.id));
    }
    if (pendingFocus.current) {
      syncMarkerSelection(current.markers, pendingFocus.current);
      focusMarker(current, pendingFocus.current);
      pendingFocus.current = null;
    } else if (filterPlaces(places, category, search).some(({ id }) => id === selectedPlace.current)) {
      syncMarkerSelection(current.markers, selectedPlace.current);
    }
  }, [category, search, places]);

  useEffect(() => {
    selectedPlace.current = selectedId;
    const current = attractionLayer.current;
    if (!current) return;
    syncMarkerSelection(current.markers, selectedId);
  }, [selectedId]);

  // Loads the selected place's detail file on demand. The portal shows the index summary while
  // the request is in flight; a stale or cleared selection aborts it and drops its response.
  useEffect(() => {
    setDetail(null);
    setDetailError(false);
    if (!selectedId) return;

    const entry = places.find(({ id }) => id === selectedId);
    if (!entry) return;

    let stale = false;
    const controller = new AbortController();
    loadPlaceDetail(selectedId, controller.signal)
      .then((loaded) => {
        if (!stale) setDetail({ ...entry, ...loaded });
      })
      .catch((cause) => {
        if (!stale && cause.name !== "AbortError") setDetailError(true);
      });

    return () => {
      stale = true;
      controller.abort();
    };
  }, [selectedId, places]);

  useEffect(() => {
    mapActiveRef.current = mapActive;
    const current = attractionLayer.current;
    if (!current) return;
    if (mapActive || desktopMap) {
      current.map.dragging.enable();
      current.map.touchZoom.enable();
    } else {
      current.map.dragging.disable();
      current.map.touchZoom.disable();
    }
  }, [mapActive, desktopMap]);

  // Events layer toggle: a separate layer group, so the category filter and
  // the mobile scroll-trap guard are untouched by it.
  useEffect(() => {
    showEventsRef.current = showEvents;
    const layer = eventLayer.current;
    if (!layer) return;
    if (showEvents && !layer.visible) {
      layer.group.addTo(layer.map);
      layer.visible = true;
    } else if (!showEvents && layer.visible) {
      layer.map.removeLayer(layer.group);
      layer.visible = false;
    }
  }, [showEvents]);

  useEffect(() => {
    let map;
    let disposed = false;
    const controller = new AbortController();

    async function initialize() {
      const L = (await import("leaflet")).default;
      if (disposed) return;

      map = L.map(container.current, {
        preferCanvas: true,
        attributionControl: false,
        minZoom: MIN_ZOOM,
        maxZoom: MAX_ZOOM,
        maxBounds: FCP_MAX_BOUNDS,
        maxBoundsViscosity: 0.8,
      });
      if (!mapActiveRef.current && !window.matchMedia("(min-width: 48rem)").matches) {
        map.dragging.disable();
        map.touchZoom.disable();
      }
      map.fitBounds(FCP_VIEW_BOUNDS);

      const reset = L.control({ position: "topleft" });
      reset.onAdd = () => {
        const wrapper = L.DomUtil.create("div", "leaflet-bar reset-view");
        const button = L.DomUtil.create("button", "", wrapper);
        button.type = "button";
        button.textContent = uiText(selectedLanguage.current).resetView;
        resetButton.current = button;
        L.DomEvent.disableClickPropagation(wrapper);
        L.DomEvent.on(button, "click", () => map.fitBounds(FCP_VIEW_BOUNDS));
        return wrapper;
      };
      reset.addTo(map);

      const group = L.layerGroup().addTo(map);
      const markers = new Map();
      for (const attraction of placesIndex) {
        // Single-category places use solid CSS class backgrounds; multi-category
        // places receive horizontal split bands generated from canonical category colors.
        const approximate = isVerified(attraction) ? "" : " attraction-marker--approximate";
        const multi = isMultiCategory(attraction);
        const bg = placeCategoryBackground(attraction);
        const iconView = markerIconView(attraction);
        const icon = L.divIcon({
          className: `attraction-marker attraction-marker--${attraction.category}${multi ? " attraction-marker--multi" : ""}${approximate}${iconView.kind === "logo" ? " attraction-marker--logo" : ""}`,
          html: iconView.html,
          iconSize: iconView.size,
          iconAnchor: iconView.anchor,
          popupAnchor: iconView.popupAnchor,
        });
        const title = markerTitle(attraction, selectedLanguage.current);
        const marker = L.marker([attraction.latitude, attraction.longitude], {
          icon,
          title,
          keyboard: true,
        });
        marker.bindPopup(() => popupContent(attraction, selectedLanguage.current), {
          className: "place-popup-container",
          maxWidth: 240,
          autoPanPadding: [16, 16],
        });
        marker.on("add", () => {
          const element = marker.getElement();
          const selected = selectedPlace.current === attraction.id;
          element?.setAttribute("aria-label", marker.options.title);
          element?.setAttribute("aria-pressed", String(selected));
          element?.classList.toggle("attraction-marker--selected", selected);
          if (element && multi) {
            element.style.background = bg;
          }
          if (element && iconView.kind === "logo") {
            element.style.setProperty("--marker-ring-color", iconView.ringColor);
          }
        });
        // Leaflet toggles a bound popup on repeat clicks; selecting always shows the summary.
        const select = () => {
          setSelectedId(attraction.id);
          if (!marker.isPopupOpen()) marker.openPopup();
        };
        marker.on("click", select);
        marker.on("keypress", (event) => {
          if (event.originalEvent.key === "Enter") select();
        });
        markers.set(attraction.id, marker);
      }
      attractionLayer.current = { group, markers, map };
      for (const attraction of filterPlaces(placesIndex, selectedCategory.current, selectedSearch.current)) {
        group.addLayer(markers.get(attraction.id));
      }
      if (pendingFocus.current) {
        focusMarker(attractionLayer.current, pendingFocus.current);
        pendingFocus.current = null;
      }
      syncMarkerSelection(markers, selectedPlace.current);
      // Deep link: /?lugar=<place-id> selects and focuses a place (promo landing pages).
      const lugar = new URLSearchParams(window.location.search).get("lugar");
      if (lugar && markers.has(lugar)) {
        setSelectedId(lugar);
        focusMarker({ map, markers, group }, lugar);
      }

      // Events layer: markers for upcoming EVENTS only — kind: "offer"
      // records (a B&B rental, placeholder partners) never get a marker —
      // filtered at runtime in America/Cancun. A linked-venue event sits on
      // its place's coordinates; a free-text venue only gets a marker when
      // it carries coordinates.
      const placesById = new Map(placesIndex.map((place) => [place.id, place]));
      const eventGroup = L.layerGroup();
      const eventEntries = [];
      const mappable = upcomingEvents(events, Date.now()).filter(
        (event) => entryKind(event) === "event",
      );
      for (const event of mappable) {
        const position = eventMarkerPosition(event, placesById);
        if (!position) continue;
        const icon = L.divIcon({
          className: "event-marker",
          html: EVENT_MARKER_ICON,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -14],
        });
        const title = localize(event.title, selectedLanguage.current);
        const marker = L.marker(position, { icon, title, keyboard: true });
        marker.bindPopup(
          () => eventPopupContent(event, placesById, selectedLanguage.current, focusListing),
          {
            className: "place-popup-container",
            maxWidth: 240,
            autoPanPadding: [16, 16],
          }
        );
        eventGroup.addLayer(marker);
        eventEntries.push({ event, marker });
      }
      eventLayer.current = { group: eventGroup, map, entries: eventEntries, visible: false };
      if (showEventsRef.current) {
        eventGroup.addTo(map);
        eventLayer.current.visible = true;
      }

      // Coincident pins (an event on its venue, double screenings, close
      // neighbors) would render on top of each other with one invisible —
      // spread them apart at low zoom and converge to true coordinates as
      // you zoom in (marker-spread.mjs). Applies to places + events together.
      const spreadItems = [];
      const placeById = new Map(placesIndex.map((p) => [p.id, p]));
      for (const [id, marker] of markers) {
        const place = placeById.get(id);
        if (place) spreadItems.push({ id: `place:${id}`, position: [place.latitude, place.longitude], marker });
      }
      for (const { event, marker } of eventEntries) {
        const position = eventMarkerPosition(event, placesById);
        if (position) spreadItems.push({ id: `event:${event.id}`, position, marker });
      }
      const spreadMarkers = () => {
        const offsets = spreadOffsets(
          spreadItems.map(({ id, position }) => ({ id, position })),
          map.getZoom(),
        );
        for (const { id, position, marker } of spreadItems) {
          const [dLat, dLon] = offsets.get(id) ?? [0, 0];
          marker.setLatLng([position[0] + dLat, position[1] + dLon]);
        }
      };
      spreadMarkers();
      map.on("zoomend", spreadMarkers);

      // Deep link (user directive): /?evento=<id> opens the map focused on
      // that event — events layer on, view moved, popup open.
      const eventParam = new URLSearchParams(window.location.search).get("evento");
      if (eventParam) {
        const entry = eventEntries.find(({ event }) => event.id === eventParam);
        const position = entry ? eventMarkerPosition(entry.event, placesById) : null;
        if (entry && position) {
          if (!eventLayer.current.visible) {
            eventGroup.addTo(map);
            eventLayer.current.visible = true;
          }
          setShowEvents(true);
          map.setView(position, Math.max(map.getZoom(), 13));
          requestAnimationFrame(() => entry.marker.openPopup());
        }
      }
      const response = await fetch("/regional-highways.geojson", {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Road data request failed: ${response.status}`);

      const data = await response.json();
      if (disposed) return;

      L.geoJSON(data, {
        style: {
          color: TOURIST_MAP_STYLE.highwayCasing,
          weight: 7,
          opacity: 1,
          lineCap: "round",
          lineJoin: "round",
        },
      }).addTo(map);

      const segments = [];
      L.geoJSON(data, {
        style: {
          color: TOURIST_MAP_STYLE.highway,
          weight: 3,
          opacity: 1,
          lineCap: "round",
          lineJoin: "round",
        },
        onEachFeature(feature) {
          const name = roadLabel(feature.properties?.NOMBRE);
          if (name && feature.geometry?.type === "LineString") {
            segments.push({
              name,
              group: labelTier(feature.properties?.TIPO_VIAL),
              coordinates: feature.geometry.coordinates,
            });
          }
        },
      }).addTo(map);

      const measure = document.createElement("canvas").getContext("2d");
      measure.font = "600 12px Arial";
      const labels = mergeRoadSegments(segments).map(({ name, group, coordinates }) => {
        const label = document.createElement("span");
        label.textContent = name;
        const tooltip = L.tooltip({
          direction: "center",
          className: "road-label",
          interactive: false,
          permanent: true,
        })
          .setContent(label);
        const bounds = L.latLngBounds(coordinates.map(([lng, lat]) => [lat, lng]));
        return { name, tier: group, coordinates, bounds, tooltip, label, width: measure.measureText(name).width };
      });

      const active = new Set();

      function updateLabels() {
        const visible = new Set();
        const zoom = map.getZoom();
        if (shouldShowLabels(zoom)) {
          const bounds = map.getBounds();
          const size = map.getSize();
          const names = new Set();
          const placed = [];
          for (const entry of labels) {
            const { name, tier, coordinates, label, tooltip, width } = entry;
            if (!shouldShowLabels(zoom, tier) || names.has(name) || !bounds.intersects(entry.bounds)) continue;
            const placement = placeRoadLabel(
              coordinates,
              ([lng, lat]) => map.latLngToContainerPoint([lat, lng]),
              width,
              size,
            );
            if (!placement || placed.some((other) => labelsOverlap(placement, other))) continue;
            placed.push(placement);
            names.add(name);
            label.style.transform = `rotate(${placement.angle}deg)`;
            tooltip.setLatLng(map.containerPointToLatLng(placement.point));
            visible.add(entry);
          }
        }

        for (const entry of active) {
          if (!visible.has(entry)) entry.tooltip.close();
        }
        for (const entry of visible) {
          if (!active.has(entry)) entry.tooltip.openOn(map);
        }
        active.clear();
        for (const entry of visible) active.add(entry);
      }

      map.on("moveend", updateLabels);
      updateLabels();
    }

    initialize().catch((cause) => {
      if (!disposed && cause.name !== "AbortError") {
        setError(true);
      }
    });

    return () => {
      disposed = true;
      controller.abort();
      attractionLayer.current = null;
      eventLayer.current = null;
      resetButton.current = null;
      map?.remove();
    };
  }, []);

  // Category filters render TWICE (user directive): above the map (sticky,
  // for filtering before scrolling) and above the places list (in the filters
  // cluster). Both instances read the same state, so they stay in sync.
  // The list variant drops the sticky bar so the two don't fight.
  const renderCategoryFilters = (extraClassName = "", withEventsToggle = true) => {
    const fromListRow = extraClassName.includes("--list");
    return (
    <nav className={`category-filters${extraClassName}`} aria-label={text.filtersLabel}>
      {CATEGORIES.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={category === id}
          onClick={() => {
            applyFilters(id, search);
            // The list-cluster row (user directive): glide the page down to
            // the results — the dropdown opens automatically once state lands,
            // so scroll on the NEXT frames when its height is final. The
            // above-map row never scrolls (the user is already at the map).
            if (fromListRow) {
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  document.querySelector(".places-dropdown")?.scrollIntoView({ behavior: "smooth", block: "start" });
                });
              });
            }
          }}
        >
          <span
            className="category-filters__icon"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: categoryIconSvg(id, { size: 16, className: "category-icon" }) }}
          />
          {localize(label, language)}
        </button>
      ))}
      {withEventsToggle && (
        // The ONE events control (user directive): a loud link straight to
        // /eventos. The events layer stays on by default.
        <a className="category-filters__events" href="/eventos">
          <span
            className="category-filters__icon"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: EVENT_MARKER_ICON }}
          />
          {text.eventsLayer}
        </a>
      )}
    </nav>
    );
  };

  return (
    <>

      <ul className="legend" aria-label={text.legendCategories}>
        <li>
          <span className="swatch" aria-hidden="true" />
          {text.legendRoad}
        </li>
        {CATEGORIES.filter(({ id }) => id !== "all").map(({ id, label }) => (
          <li key={id}>
            <span
              className={`legend__icon legend__icon--${id}`}
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: categoryIconSvg(id, { size: 16, className: "category-icon" }) }}
            />
            {localize(label, language)}
          </li>
        ))}
      </ul>
      {error && <p role="alert">{text.loadError}</p>}
      {renderCategoryFilters("")}
      <div className="map-container map-workspace">
        <div className="map-workspace__map">
          <div className="map-wrapper">
            <div ref={container} className="map" aria-label={text.mapLabel} />
            <div
              className={`map-mobile-overlay${mapActive ? " hidden" : ""}`}
              onClick={() => setMapActive(true)}
            >
              <span aria-hidden="true">👆</span>
              <span>Pulsa para usar el mapa</span>
              <span>Tap to use map</span>
            </div>
            {mapActive && (
              <button
                type="button"
                className="map-mobile-done"
                onClick={() => setMapActive(false)}
                aria-label={language === "en" ? "Close map interaction" : "Cerrar interacción con mapa"}
              >
                ✕
              </button>
            )}
          </div>
        </div>
        <div className="map-workspace__portal">
          <PlacePortal
            attraction={selectedPlaceView}
            language={language}
            onClear={() => setSelectedId(null)}
            isSaved={selectedId ? savedPlaceIds.includes(selectedId) : false}
            onToggleSave={offlineStatus !== "unsupported" ? handleToggleSavePlace : null}
            detailUnavailable={detailError && !isOnline && (selectedId ? !savedPlaceIds.includes(selectedId) : true)}
          />
          {detailError && isOnline && (
            <p className="place-portal__note" role="alert">
              {text.detailsError}
            </p>
          )}
        </div>
      </div>
      <section className="hero" aria-label={text.heading}>
        <p className="hero__eyebrow">{text.heroEyebrow}</p>
        <h1 className="hero__wordmark">
          <span className="hero__wordmark-visual" aria-hidden="true">
            <img
              className="hero__letters"
              src="/img/fcp-letters.webp"
              alt=""
              width={1920}
              height={728}
              decoding="async"
            />
          </span>
          <span className="visually-hidden">{text.heading}</span>
        </h1>
        <p className="hero__subheading">{text.heroSubheading}</p>
      </section>
      {children}
      {renderCategoryFilters(" category-filters--list", false)}
      <div className="map-search" role="search">
        <label className="map-search__label" htmlFor="map-search-input">
          {text.searchLabel}
        </label>
        <input
          id="map-search-input"
          className="map-search__input"
          type="search"
          value={search}
          placeholder={text.searchPlaceholder}
          autoComplete="off"
          aria-describedby="map-search-empty"
          onChange={(event) => applyFilters(category, event.target.value)}
        />
        <p id="map-search-empty" className="map-search__empty" role="status">
          {noResults ? text.searchEmpty : ""}
        </p>
      </div>
      <div className="offline-quickbar" role="region" aria-label={text.offlineHeading}>
        <div className="offline-quickbar__content">
          <div className="offline-quickbar__status" role="status" aria-live="polite">
            <span
              className={`offline-quickbar__dot offline-quickbar__dot--${offlineStatus}`}
              aria-hidden="true"
            />
            <span className="offline-quickbar__text">{offlineStatusLabel()}</span>
          </div>
          <div className="offline-quickbar__actions">
            {offlineStatus === "unsupported" ? null : offlineStatus === "idle" || offlineStatus === "failed" ? (
              <button
                type="button"
                className="offline-quickbar__btn offline-quickbar__btn--primary"
                onClick={handleSaveSharedMap}
              >
                {text.offlineSaveMap}
              </button>
            ) : offlineStatus === "ready" ? (
              <>
                <button
                  type="button"
                  className="offline-quickbar__btn"
                  onClick={handleUpdateSharedMap}
                >
                  {text.offlineUpdateMap}
                </button>
                <button
                  type="button"
                  className="offline-quickbar__btn offline-quickbar__btn--danger"
                  onClick={handleRemoveSharedMap}
                >
                  {text.offlineRemoveMap}
                </button>
              </>
            ) : null}
            <a
              href="#offline-management"
              className="offline-quickbar__link"
              onClick={() => {
                if (offlineDetailsRef.current) offlineDetailsRef.current.open = true;
              }}
            >
              {text.offlineManage}
            </a>
          </div>
        </div>
      </div>
      <details className="places-dropdown" open={category !== "all"}>
        <summary>
          <span>{language === "en" ? "Places on the map" : "Lugares en el mapa"}</span>
          <span className="places-dropdown__count">{filteredReferences.length}</span>
        </summary>
        <section className="listing-references" aria-labelledby="listing-references-heading">
          <h2 id="listing-references-heading" className="visually-hidden">
            {text.listingsHeading}
          </h2>
          <ul>
            {filteredReferences.map((place) => {
              const name = localize(place.name, language);
              const action = text.listingsAction.replace("{name}", name);
              const categories = categorySummary(place, language);
              const isMulti = isMultiCategory(place);
              return (
                <li key={place.id}>
                  <button
                    type="button"
                    className={`listing-references__button${isMulti ? " listing-references__button--multi" : ""}`}
                    style={placeCategoryStyle(place)}
                    aria-label={categories ? `${action} — ${categories}` : action}
                    onClick={() => focusListing(place.id)}
                  >
                    <span className="listing-references__header">
                      <span
                        className="listing-references__icon"
                        aria-hidden="true"
                        dangerouslySetInnerHTML={{
                          __html: categoryIconSvg(place.category, { size: 16 }),
                        }}
                      />
                      <span className="listing-references__name">{name}</span>
                    </span>
                    <span className="listing-references__category">{categories}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </details>
      <details
        id="offline-management"
        ref={offlineDetailsRef}
        className="offline-management"
      >
        <summary className="offline-management__summary">
          <span
            className={`offline-quickbar__dot offline-quickbar__dot--${offlineStatus}`}
            aria-hidden="true"
          />
          <span className="offline-management__summary-label">{text.offlineHeading}</span>
          <span className="offline-management__chevron" aria-hidden="true">▾</span>
        </summary>
        <div className="offline-management__header">
          <h2 id="offline-management-heading" className="visually-hidden">
            {text.offlineHeading}
          </h2>
          <p>{text.offlineDescription}</p>
        </div>
        <div className="offline-management__grid">
          <div className="offline-card offline-card--shared">
            <h3>{text.offlineSharedMapHeading}</h3>
            <p className="offline-card__status" role="status" aria-live="polite">
              {offlineStatusLabel()}
            </p>
            {offlineStatus === "idle" && (
              <button
                type="button"
                className="offline-btn offline-btn--primary"
                onClick={handleSaveSharedMap}
              >
                {text.offlineSaveMap}
              </button>
            )}
            {offlineStatus === "failed" && (
              <button
                type="button"
                className="offline-btn offline-btn--primary"
                onClick={handleSaveSharedMap}
              >
                {text.offlineSaveMap}
              </button>
            )}
            {(offlineStatus === "ready" || offlineStatus === "updating") && (
              <div className="offline-card__actions">
                <button
                  type="button"
                  className="offline-btn"
                  onClick={handleUpdateSharedMap}
                  disabled={offlineStatus === "updating"}
                >
                  {text.offlineUpdateMap}
                </button>
                <button
                  type="button"
                  className="offline-btn offline-btn--danger"
                  onClick={handleRemoveSharedMap}
                >
                  {text.offlineRemoveMap}
                </button>
              </div>
            )}
          </div>
          <div className="offline-card offline-card--places">
            <h3>
              {text.offlineSavedPlacesHeading} ({savedPlacesList.length})
            </h3>
            {savedPlacesList.length === 0 ? (
              <p className="offline-card__empty">{text.offlineNoSavedPlaces}</p>
            ) : (
              <ul className="offline-places-list" aria-label={text.offlineSavedPlacesHeading}>
                {savedPlacesList.map((place) => {
                  const placeName = localize(place.name, language);
                  return (
                    <li key={place.id} className="offline-places-list__item">
                      <span className="offline-places-list__name">{placeName}</span>
                      <div className="offline-places-list__actions">
                        <button
                          type="button"
                          className="offline-places-list__btn offline-places-list__btn--view"
                          onClick={() => focusListing(place.id)}
                        >
                          {text.offlineViewOnMap}
                        </button>
                        <button
                          type="button"
                          className="offline-places-list__btn offline-places-list__btn--remove"
                          onClick={() => handleRemoveSavedPlace(place.id)}
                          aria-label={`${text.offlineRemoveSavedPlace}: ${placeName}`}
                        >
                          {text.offlineRemoveSavedPlace}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
        <div className="offline-management__notices">
          <p className="offline-notice">{text.offlineStorageNotice}</p>
          <p className="offline-notice">{text.offlineConnectivityNotice}</p>
        </div>
      </details>
      <section className="business-cta" aria-labelledby="business-cta-heading">
        <h2 id="business-cta-heading">{text.ctaHeading}</h2>
        <p>{text.ctaDescription}</p>
        <div className="business-cta__actions">
          <a
            className="business-cta__whatsapp"
            href="https://wa.me/529841841313"
            target="_blank"
            rel="noopener noreferrer"
          >
            {text.ctaRequest}
          </a>
          <button
            type="button"
            aria-expanded={ctaMessage === "learn"}
            aria-controls="business-cta-message"
            onClick={() => setCtaMessage(ctaMessage === "learn" ? null : "learn")}
          >
            {text.ctaLearn}
          </button>
        </div>
        <p className="business-cta__helper">{text.ctaWhatsappNote}</p>
        <p id="business-cta-message" className="business-cta__message" role="status">
          {ctaMessage === "learn" && text.ctaLearnMessage}
        </p>
      </section>
    </>
  );
}
