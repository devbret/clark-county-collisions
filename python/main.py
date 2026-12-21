import config
import data_io
import transform


def main():
    df = data_io.read_collisions(config.INPUT_CSV)
    df = transform.add_lat_lon(df, config.SOURCE_CRS, config.TARGET_CRS)
    df_out = data_io.select_fields(df, config.FIELDS)
    data_io.write_json(df_out, config.OUTPUT_JSON)
    print(f"Saved {len(df_out)} rows to {config.OUTPUT_JSON}")


if __name__ == "__main__":
    main()
