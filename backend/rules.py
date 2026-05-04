def apply_rules(params):

    eye = params.get("ID_Eye_Size", 0)
    cheeks = params.get("ID_Cheek_Fullness", 0)

    if eye > 0.75 and "ID_Mouth_Width" in params:
        params["ID_Mouth_Width"] *= 0.9

    if cheeks > 0.7 and "EX_Smile" in params:
        params["EX_Smile"] = min(params["EX_Smile"] + 0.1, 1.0)

    return params