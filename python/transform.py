from pyproj import Transformer


def add_lat_lon(df, source_crs, target_crs):
    transformer = Transformer.from_crs(source_crs, target_crs, always_xy=True)

    lonlat = df.apply(lambda r: transformer.transform(r["X"], r["Y"]), axis=1)

    df_out = df.copy()
    df_out["lon"] = [p[0] for p in lonlat]
    df_out["lat"] = [p[1] for p in lonlat]
    return df_out
