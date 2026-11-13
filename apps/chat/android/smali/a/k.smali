.class public abstract La/k;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field public static final a:[La/j;


# direct methods
.method static constructor <clinit>()V
    .locals 28

    new-instance v9, La/j;

    const/4 v7, 0x4

    const-string v8, "Recommended. Good tool use for its size."

    const-string v1, "qwen2.5-1.5b-instruct-q4_k_m"

    const-string v2, "Qwen2.5 1.5B Instruct (Q4_K_M)"

    const-string v3, "https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf"

    const-wide/32 v4, 0x4298f620

    const-string v6, "6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e"

    move-object v0, v9

    invoke-direct/range {v0 .. v8}, La/j;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;JLjava/lang/String;ILjava/lang/String;)V

    new-instance v0, La/j;

    const/16 v17, 0x8

    const-string v18, "Better answers, slower; needs 8 GB RAM or more."

    const-string v11, "qwen2.5-3b-instruct-q4_k_m"

    const-string v12, "Qwen2.5 3B Instruct (Q4_K_M)"

    const-string v13, "https://huggingface.co/Qwen/Qwen2.5-3B-Instruct-GGUF/resolve/main/qwen2.5-3b-instruct-q4_k_m.gguf"

    const-wide/32 v14, 0x7d76b9a0

    const-string v16, "626b4a6678b86442240e33df819e00132d3ba7dddfe1cdc4fbb18e0a9615c62d"

    move-object v10, v0

    invoke-direct/range {v10 .. v18}, La/j;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;JLjava/lang/String;ILjava/lang/String;)V

    new-instance v1, La/j;

    const/16 v26, 0x3

    const-string v27, "Fastest; for older phones. Weak at tools."

    const-string v20, "qwen2.5-0.5b-instruct-q4_k_m"

    const-string v21, "Qwen2.5 0.5B Instruct (Q4_K_M)"

    const-string v22, "https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf"

    const-wide/32 v23, 0x1d4a2b60

    const-string v25, "74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db"

    move-object/from16 v19, v1

    invoke-direct/range {v19 .. v27}, La/j;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;JLjava/lang/String;ILjava/lang/String;)V

    filled-new-array {v9, v0, v1}, [La/j;

    move-result-object v0

    sput-object v0, La/k;->a:[La/j;

    return-void
.end method

.method public static a(Ljava/lang/String;)La/j;
    .locals 4

    sget-object v0, La/k;->a:[La/j;

    const/4 v1, 0x0

    :goto_0
    const/4 v2, 0x3

    if-ge v1, v2, :cond_1

    aget-object v2, v0, v1

    iget-object v3, v2, La/j;->a:Ljava/lang/String;

    invoke-virtual {v3, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_0

    return-object v2

    :cond_0
    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_1
    const/4 p0, 0x0

    return-object p0
.end method

.method public static b(Ljava/lang/String;)Lorg/json/JSONArray;
    .locals 8

    new-instance v0, Lorg/json/JSONArray;

    invoke-direct {v0}, Lorg/json/JSONArray;-><init>()V

    sget-object v1, La/k;->a:[La/j;

    const/4 v2, 0x0

    :goto_0
    const/4 v3, 0x3

    if-ge v2, v3, :cond_0

    aget-object v3, v1, v2

    new-instance v4, Lorg/json/JSONObject;

    invoke-direct {v4}, Lorg/json/JSONObject;-><init>()V

    iget-object v5, v3, La/j;->a:Ljava/lang/String;

    const-string v6, "id"

    invoke-virtual {v4, v6, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object v4

    iget-object v5, v3, La/j;->b:Ljava/lang/String;

    const-string v6, "label"

    invoke-virtual {v4, v6, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object v4

    const-string v5, "bytes"

    iget-wide v6, v3, La/j;->f:J

    invoke-virtual {v4, v5, v6, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    move-result-object v4

    const-string v5, "minRamGb"

    iget v6, v3, La/j;->g:I

    invoke-virtual {v4, v5, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    move-result-object v4

    iget-object v5, v3, La/j;->e:Ljava/lang/String;

    const-string v6, "note"

    invoke-virtual {v4, v6, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object v4

    iget-object v3, v3, La/j;->a:Ljava/lang/String;

    invoke-virtual {v3, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    const-string v5, "recommended"

    invoke-virtual {v4, v5, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    move-result-object v3

    invoke-virtual {v0, v3}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    :cond_0
    return-object v0
.end method
