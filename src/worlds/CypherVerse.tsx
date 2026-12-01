
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  StandardReality,
  LostWorld,
  Fog,
} from "cyengine";

import CloudySky from "ideas/CloudySky";

import ParcelLayer from "../parcels/ParcelLayer";
import ParcelDirectory from "../parcels/ParcelDirectory";

import {
  useParcels,
} from "../parcels/useParcels";

import type {
  Parcel,
} from "../parcels/types";

import {
  EditorProvider,
} from "../editor/context/EditorContext";

import Scene from "../editor/scene/Scene";
import Link from "../ideas/inputs/Link";

import {
  fetchPublicProject,
} from "../projects/useProjects";

import type {
  Project,
} from "../projects/useProjects";

import {
  useMarketplace,
} from "../marketplace";

import type {
  CyphPaymentQuote,
} from "../marketplace/types";

import {
  useAuthContext,
} from "../ideas/context/AuthContext";

import LandmarkLayer from "./LandmarkLayer";
import CypherVerseMapLayer from "./CypherVerseMapLayer";

import {
  CITY_CENTER,
} from "../parcels/parcelCoordinates";


/**
 * =========================================================
 * WORLD CONFIGURATION
 * =========================================================
 *
 * Database coordinates:
 *
 * - World center: 2400, 2400
 * - Parcel size: 16 × 16
 * - Initial chunk: 512 × 512
 *
 * The initial chunk is aligned to the chunk grid and
 * contains Genesis at (2400, 2400).
 */

interface WorldBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

const CHUNK_SIZE = 512;

const INITIAL_WORLD_MIN =
  Math.floor(CITY_CENTER / CHUNK_SIZE) * CHUNK_SIZE;

const INITIAL_WORLD_MAX =
  INITIAL_WORLD_MIN + CHUNK_SIZE;

const WORLD_BOUNDS: WorldBounds = {
  minX: INITIAL_WORLD_MIN,
  maxX: INITIAL_WORLD_MAX,
  minY: INITIAL_WORLD_MIN,
  maxY: INITIAL_WORLD_MAX,
};


/**
 * =========================================================
 * CYPHERVERSE
 * =========================================================
 */

export default function CypherVerse() {
  const {
    cyphAccount,
    cyphAccountLoading,
    cyphAccountError,
    isAuthenticated,
    refreshCyphAccount,
  } = useAuthContext();


  /**
   * =======================================================
   * PARCEL DATA
   * =======================================================
   */

  const {
    parcels: fetchedParcels,
    loading,
    error,
    refresh,
    loadChunk,
  } = useParcels({
    enabled: true,

    minX: WORLD_BOUNDS.minX,
    maxX: WORLD_BOUNDS.maxX,

    minY: WORLD_BOUNDS.minY,
    maxY: WORLD_BOUNDS.maxY,

    chunkSize: CHUNK_SIZE,
  });


  /**
   * =======================================================
   * DISPLAYED PARCELS
   * =======================================================
   */

  const [
    parcels,
    setParcels,
  ] = useState<Parcel[]>([]);

  useEffect(() => {
    setParcels(fetchedParcels);
  }, [
    fetchedParcels,
  ]);


  /**
   * =======================================================
   * SELECTED PARCEL
   * =======================================================
   */

  const [
    selectedParcelId,
    setSelectedParcelId,
  ] = useState<string | null>(null);

  const selectedParcel = useMemo(
    () =>
      parcels.find(
        (parcel) =>
          parcel.id === selectedParcelId,
      ) ?? null,
    [
      parcels,
      selectedParcelId,
    ],
  );

  const selectedParcelProject =
    selectedParcel?.project ?? null;


  /**
   * =======================================================
   * LOADED PARCEL PROJECT
   * =======================================================
   */

  const [
    loadedParcelProject,
    setLoadedParcelProject,
  ] = useState<Project | null>(null);

  useEffect(() => {
    let cancelled = false;

    setLoadedParcelProject(null);

    const slug =
      selectedParcelProject?.slug ?? null;

    if (!slug) {
      return () => {
        cancelled = true;
      };
    }

    void fetchPublicProject(slug)
      .then((project) => {
        if (!cancelled) {
          setLoadedParcelProject(project);
        }
      })
      .catch((projectError) => {
        if (!cancelled) {
          console.error(
            "Failed to load parcel project scene:",
            projectError,
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    selectedParcelProject?.slug,
  ]);


  /**
   * =======================================================
   * MARKETPLACE
   * =======================================================
   */

  const {
    actionParcelId,
    actionType,
    actionError,
    buyParcel,
    prepareCyphCheckout,
    payWithCyph,
    reserveParcel,
    listParcel,
    clearAction,
  } = useMarketplace();

  const [
    cyphCheckout,
    setCyphCheckout,
  ] = useState<{
    parcelId: string;
    orderId: string;
    quote: CyphPaymentQuote;
  } | null>(null);


  /**
   * =======================================================
   * SELECT PARCEL
   * =======================================================
   */

  const handleParcelSelect = useCallback(
    (parcel: Parcel) => {
      setSelectedParcelId(parcel.id);
      clearAction();
    },
    [
      clearAction,
    ],
  );


  /**
   * =======================================================
   * BUY PARCEL
   * =======================================================
   */

  const handleBuyParcel = useCallback(
    async (parcel: Parcel) => {
      if (actionParcelId || !parcel?.id) {
        return;
      }

      const result = await buyParcel(parcel);

      if (!result.success) {
        return;
      }

      await refresh();

      setSelectedParcelId(parcel.id);
    },
    [
      actionParcelId,
      buyParcel,
      refresh,
    ],
  );


  /**
   * =======================================================
   * CYPH PARCEL CHECKOUT
   * =======================================================
   *
   * First click creates the order and obtains a server quote.
   * Second click submits the payment to the backend.
   */

  const handleBuyWithCyph = useCallback(
    async (parcel: Parcel) => {
      if (actionParcelId || !parcel?.id) {
        return;
      }

      if (cyphCheckout?.parcelId === parcel.id) {
        const result = await payWithCyph(
          parcel.id,
          cyphCheckout.orderId,
        );

        if (!result.success) {
          return;
        }

        setCyphCheckout(null);

        await Promise.all([
          refresh(),
          refreshCyphAccount(),
        ]);

        setSelectedParcelId(parcel.id);
        return;
      }

      setCyphCheckout(null);

      const result = await prepareCyphCheckout(parcel);

      if (
        !result.success ||
        !result.order ||
        !result.quote
      ) {
        return;
      }

      setCyphCheckout({
        parcelId: parcel.id,
        orderId: result.order.id,
        quote: result.quote,
      });
    },
    [
      actionParcelId,
      cyphCheckout,
      payWithCyph,
      prepareCyphCheckout,
      refresh,
      refreshCyphAccount,
    ],
  );


  /**
   * =======================================================
   * RESERVE PARCEL
   * =======================================================
   */

  const handleReserveParcel = useCallback(
    async (parcel: Parcel) => {
      if (actionParcelId) {
        return;
      }

      const result = await reserveParcel(parcel);

      if (!result.success) {
        return;
      }

      if (result.parcel) {
        setParcels((currentParcels) =>
          currentParcels.map((currentParcel) =>
            currentParcel.id === result.parcel!.id
              ? result.parcel!
              : currentParcel,
          ),
        );

        setSelectedParcelId(result.parcel.id);
      }

      await refresh();
    },
    [
      actionParcelId,
      reserveParcel,
      refresh,
    ],
  );


  /**
   * =======================================================
   * LIST PARCEL
   * =======================================================
   */

  const handleListParcel = useCallback(
    async (
      parcel: Parcel,
      requestedPrice?: string,
    ) => {
      if (actionParcelId) {
        return;
      }

      const price =
        requestedPrice !== undefined
          ? requestedPrice.trim()
          : parcel.price !== null &&
              parcel.price !== undefined
            ? String(parcel.price).trim()
            : "";

      const result = await listParcel(
        parcel,
        price,
      );

      if (!result.success) {
        return;
      }

      if (result.parcel) {
        setParcels((currentParcels) =>
          currentParcels.map((currentParcel) =>
            currentParcel.id === result.parcel!.id
              ? result.parcel!
              : currentParcel,
          ),
        );

        setSelectedParcelId(result.parcel.id);
      }

      await refresh();
    },
    [
      actionParcelId,
      listParcel,
      refresh,
    ],
  );


  /**
   * =======================================================
   * PARCEL ACTION TYPE
   * =======================================================
   */

  const parcelActionType =
    actionType === "buy" ||
    actionType === "reserve" ||
    actionType === "list"
      ? actionType
      : null;


  /**
   * =======================================================
   * PARCEL LOADING ERROR
   * =======================================================
   */

  useEffect(() => {
    if (!error) {
      return;
    }

    console.error(
      "CypherVerse parcel loading error:",
      error,
    );
  }, [
    error,
  ]);


  /**
   * =======================================================
   * CLEAR INVALID SELECTION
   * =======================================================
   */

  useEffect(() => {
    if (!selectedParcelId) {
      return;
    }

    const stillLoaded = parcels.some(
      (parcel) =>
        parcel.id === selectedParcelId,
    );

    if (!stillLoaded) {
      setSelectedParcelId(null);
      clearAction();
    }
  }, [
    parcels,
    selectedParcelId,
    clearAction,
  ]);


  /**
   * =======================================================
   * WORLD
   * =======================================================
   */

  return (
    <StandardReality
      environmentProps={{
        dev:
          process.env.NODE_ENV === "development",

        canvasProps: {
          frameloop: "demand",
        },
      }}

      playerProps={{
        flying: true,
      }}
    >

      {/* =================================================
          PUBLISHED PROJECT
          ================================================= */}

      {loadedParcelProject?.scene && (
        <EditorProvider
          initialScene={loadedParcelProject.scene}
          editorActive={false}
        >
          <Scene />
        </EditorProvider>
      )}


      {/* =================================================
          WORLD ENVIRONMENT
          ================================================= */}

      <LostWorld />

      <CloudySky
        position={[0, 0, 0]}
        colors={[
          0.7,
          0.85,
          1,

          0.4,
          0.65,
          0.9,

          0.2,
          0.45,
          0.7,

          0.1,
          0.2,
          0.5,
        ]}
      />

      <Fog
        color="#6f766f"
        near={100}
        far={1000}
      />

      <ambientLight />


      

      <group position-y={0}>

        <ParcelLayer
          parcels={parcels}
          tileSize={16}
          origin={[0, 0, 0]}
          interactive={true}

          selectedParcelId={selectedParcelId}

          onBuyWithCyph={handleBuyWithCyph}

          cyphQuote={
            cyphCheckout?.parcelId === selectedParcelId
              ? cyphCheckout.quote
              : null
          }

          onReserve={handleReserveParcel}

          actionError={actionError}

          onBuy={handleBuyParcel}
          onList={handleListParcel}
          actionParcelId={actionParcelId}
          actionType={parcelActionType}

          onRequestBounds={({
            minX,
            maxX,
            minY,
            maxY,
          }) => {
            void loadChunk(
              minX,
              maxX,
              minY,
              maxY,
            );
          }}
        />

        <CypherVerseMapLayer
          showLabels={true}
        />

        <LandmarkLayer
          parcels={parcels}
          tileSize={16}
          origin={[0, 0, 0]}
        />

      </group>


      {/* =================================================
          LAND DIRECTORY
          ================================================= */}

      <ParcelDirectory
        parcels={parcels}

        selectedParcelId={selectedParcelId}

        onSelect={handleParcelSelect}

        onBuy={handleBuyParcel}

        onBuyWithCyph={handleBuyWithCyph}

        cyphQuote={
          cyphCheckout?.parcelId === selectedParcelId
            ? cyphCheckout.quote
            : null
        }

        cyphBalance={cyphAccount?.balance ?? null}
        cyphAccountLoading={cyphAccountLoading}
        cyphAccountError={cyphAccountError}
        isAuthenticated={isAuthenticated}

        onReserve={handleReserveParcel}
        onList={handleListParcel}

        actionParcelId={actionParcelId}
        actionType={parcelActionType}
        actionError={actionError}
      />


      {/* =================================================
          LOADING
          ================================================= */}

      {loading && null}


      {/* =================================================
          CYPH ACTIVITY
          ================================================= */}

      <EditorProvider editorActive={false}>
        <Link
          href="/account"
          position-x={-1.5}
          position-z={0.75}
        >
          CYPH Activity
        </Link>
      </EditorProvider>

    </StandardReality>
  );
}
