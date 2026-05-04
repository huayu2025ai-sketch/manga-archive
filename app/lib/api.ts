import { supabase } from "@/lib/supabase";
import { Series, Volume } from "@/app/types";

// Convert DB snake_case row to frontend camelCase Series
function fromDb(row: Record<string, unknown>): Series {
  const physical =
    row.physical_unsealed !== undefined
      ? {
          unsealed: Boolean(row.physical_unsealed),
          hasObi: Boolean(row.physical_has_obi),
          firstPrintBonus: (row.physical_first_print_bonus as string) || undefined,
          foxingGrade: Number(row.physical_foxing_grade || 0),
        }
      : undefined;

  const location =
    row.location_shelf != null
      ? {
          shelf: String(row.location_shelf),
          layer: String(row.location_layer || ""),
          grid: String(row.location_grid || ""),
        }
      : undefined;

  return {
    id: String(row.id),
    title: String(row.title),
    originalTitle: (row.original_title as string) || undefined,
    author: String(row.author),
    publisher: String(row.publisher),
    versionType: String(row.version_type) as Series["versionType"],
    status: String(row.status) as Series["status"],
    tags: (row.tags as string[]) || [],
    totalVolumes: Number(row.total_volumes || 0),
    acquiredVolumes: Number(row.acquired_volumes || 0),
    spineColor: String(row.spine_color),
    spineWidth: Number(row.spine_width || 30),
    coverColor: String(row.cover_color),
    coverImageUrl: (row.cover_image_url as string) || undefined,
    totalCost: row.total_cost ? Number(row.total_cost) : undefined,
    currency: (row.currency as Series["currency"]) || undefined,
    publishedDate: (row.published_date as string) || undefined,
    purchaseDate: (row.purchase_date as string) || undefined,
    purchaseStatus: (row.purchase_status as Series["purchaseStatus"]) || undefined,
    readStatus: (row.read_status as Series["readStatus"]) || undefined,
    physical,
    location,
    volumes:
      (row.volumes as Record<string, unknown>[] | undefined)?.map((v) => ({
        id: String(v.id),
        seriesId: String(v.series_id),
        volNumber: Number(v.vol_number),
        isbn: (v.isbn as string) || undefined,
        locationId: (v.location_id as string) || undefined,
        purchasePrice: v.purchase_price ? Number(v.purchase_price) : undefined,
        currency: (v.currency as Volume["currency"]) || undefined,
        conditionGrade: v.condition_grade ? Number(v.condition_grade) : undefined,
        purchaseDate: (v.purchase_date as string) || undefined,
      })) || undefined,
  };
}

// Convert frontend camelCase Series patch to DB snake_case
function toDb(patch: Partial<Series>): Record<string, unknown> {
  const db: Record<string, unknown> = {};

  if (patch.title !== undefined) db.title = patch.title;
  if (patch.originalTitle !== undefined) db.original_title = patch.originalTitle;
  if (patch.author !== undefined) db.author = patch.author;
  if (patch.publisher !== undefined) db.publisher = patch.publisher;
  if (patch.versionType !== undefined) db.version_type = patch.versionType;
  if (patch.status !== undefined) db.status = patch.status;
  if (patch.tags !== undefined) db.tags = patch.tags;
  if (patch.totalVolumes !== undefined) db.total_volumes = patch.totalVolumes;
  if (patch.acquiredVolumes !== undefined) db.acquired_volumes = patch.acquiredVolumes;
  if (patch.spineColor !== undefined) db.spine_color = patch.spineColor;
  if (patch.spineWidth !== undefined) db.spine_width = patch.spineWidth;
  if (patch.coverColor !== undefined) db.cover_color = patch.coverColor;
  if (patch.coverImageUrl !== undefined) db.cover_image_url = patch.coverImageUrl ?? null;
  if (patch.totalCost !== undefined) db.total_cost = patch.totalCost ?? null;
  if (patch.currency !== undefined) db.currency = patch.currency ?? null;
  if (patch.publishedDate !== undefined) db.published_date = patch.publishedDate ?? null;
  if (patch.purchaseDate !== undefined) db.purchase_date = patch.purchaseDate ?? null;
  if (patch.purchaseStatus !== undefined) db.purchase_status = patch.purchaseStatus ?? null;
  if (patch.readStatus !== undefined) db.read_status = patch.readStatus ?? null;

  if (patch.physical) {
    db.physical_unsealed = patch.physical.unsealed;
    db.physical_has_obi = patch.physical.hasObi;
    db.physical_first_print_bonus = patch.physical.firstPrintBonus ?? null;
    db.physical_foxing_grade = patch.physical.foxingGrade;
  }

  if (patch.location !== undefined) {
    if (patch.location && patch.location.shelf) {
      db.location_shelf = patch.location.shelf;
      db.location_layer = patch.location.layer || null;
      db.location_grid = patch.location.grid || null;
    } else {
      db.location_shelf = null;
      db.location_layer = null;
      db.location_grid = null;
    }
  }

  return db;
}

export async function fetchSeries(): Promise<Series[] | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("series")
    .select("*, volumes(*)")
    .order("title", { ascending: true });

  if (error) {
    console.error("fetchSeries error:", error);
    return null;
  }

  return (data as Record<string, unknown>[]).map(fromDb);
}

export async function createSeries(
  series: Omit<Series, "id">
): Promise<Series | null> {
  if (!supabase) return null;

  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) {
    console.error("createSeries: no authenticated user");
    return null;
  }

  const dbPayload = toDb(series);
  dbPayload.user_id = userId;

  const { data, error } = await supabase
    .from("series")
    .insert(dbPayload)
    .select()
    .single();

  if (error) {
    console.error("createSeries error:", error);
    return null;
  }

  return fromDb(data as Record<string, unknown>);
}

export async function uploadCoverImage(
  file: File
): Promise<string | null> {
  if (!supabase) return null;

  const ext = file.name.split(".").pop() || "jpg";
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from("covers").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });

  if (error) {
    console.error("uploadCoverImage error:", error);
    return null;
  }

  const { data } = supabase.storage.from("covers").getPublicUrl(path);
  return data?.publicUrl || null;
}

export async function updateSeries(
  id: string,
  patch: Partial<Series>
): Promise<Series | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("series")
    .update(toDb(patch))
    .eq("id", id)
    .select("*, volumes(*)")
    .single();

  if (error) {
    console.error("updateSeries error:", error);
    return null;
  }

  return fromDb(data as Record<string, unknown>);
}

export async function deleteSeries(id: string): Promise<boolean> {
  if (!supabase) return false;

  const { error } = await supabase.from("series").delete().eq("id", id);

  if (error) {
    console.error("deleteSeries error:", error);
    return false;
  }

  return true;
}

// Volumes API
export async function fetchVolumes(seriesId: string): Promise<Volume[] | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("volumes")
    .select("*")
    .eq("series_id", seriesId)
    .order("vol_number", { ascending: true });

  if (error) {
    console.error("fetchVolumes error:", error);
    return null;
  }

  return (data as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    seriesId: String(row.series_id),
    volNumber: Number(row.vol_number),
    isbn: (row.isbn as string) || undefined,
    locationId: (row.location_id as string) || undefined,
    purchasePrice: row.purchase_price ? Number(row.purchase_price) : undefined,
    currency: (row.currency as Volume["currency"]) || undefined,
    conditionGrade: row.condition_grade ? Number(row.condition_grade) : undefined,
    purchaseDate: (row.purchase_date as string) || undefined,
  }));
}

export async function createVolume(
  volume: Omit<Volume, "id">
): Promise<Volume | null> {
  if (!supabase) return null;

  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) {
    console.error("createVolume: no authenticated user");
    return null;
  }

  const { data, error } = await supabase
    .from("volumes")
    .insert({
      series_id: volume.seriesId,
      user_id: userId,
      vol_number: volume.volNumber,
      isbn: volume.isbn,
      location_id: volume.locationId,
      purchase_price: volume.purchasePrice,
      currency: volume.currency,
      condition_grade: volume.conditionGrade,
      purchase_date: volume.purchaseDate,
    })
    .select()
    .single();

  if (error) {
    console.error("createVolume error:", error);
    return null;
  }

  return {
    id: String(data.id),
    seriesId: String(data.series_id),
    volNumber: Number(data.vol_number),
    isbn: data.isbn || undefined,
    locationId: data.location_id || undefined,
    purchasePrice: data.purchase_price ? Number(data.purchase_price) : undefined,
    currency: data.currency || undefined,
    conditionGrade: data.condition_grade ? Number(data.condition_grade) : undefined,
    purchaseDate: data.purchase_date || undefined,
  };
}

export async function updateVolume(
  id: string,
  patch: Partial<Volume>
): Promise<Volume | null> {
  if (!supabase) return null;

  const db: Record<string, unknown> = {};
  if (patch.volNumber !== undefined) db.vol_number = patch.volNumber;
  if (patch.isbn !== undefined) db.isbn = patch.isbn;
  if (patch.locationId !== undefined) db.location_id = patch.locationId;
  if (patch.purchasePrice !== undefined) db.purchase_price = patch.purchasePrice;
  if (patch.currency !== undefined) db.currency = patch.currency;
  if (patch.conditionGrade !== undefined) db.condition_grade = patch.conditionGrade;
  if (patch.purchaseDate !== undefined) db.purchase_date = patch.purchaseDate;

  const { data, error } = await supabase
    .from("volumes")
    .update(db)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("updateVolume error:", error);
    return null;
  }

  return {
    id: String(data.id),
    seriesId: String(data.series_id),
    volNumber: Number(data.vol_number),
    isbn: data.isbn || undefined,
    locationId: data.location_id || undefined,
    purchasePrice: data.purchase_price ? Number(data.purchase_price) : undefined,
    currency: data.currency || undefined,
    conditionGrade: data.condition_grade ? Number(data.condition_grade) : undefined,
    purchaseDate: data.purchase_date || undefined,
  };
}

export async function deleteVolume(id: string): Promise<boolean> {
  if (!supabase) return false;

  const { error } = await supabase.from("volumes").delete().eq("id", id);

  if (error) {
    console.error("deleteVolume error:", error);
    return false;
  }

  return true;
}
