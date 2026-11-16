.class Lcom/meridian/shell/MainActivity$Deck;
.super Ljava/lang/Object;
.source "SourceFile"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lcom/meridian/shell/MainActivity;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x1
    name = "Deck"
.end annotation


# instance fields
.field final synthetic this$0:Lcom/meridian/shell/MainActivity;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity;)V
    .locals 0

    iput-object p1, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method private run(Ljava/lang/String;)Ljava/lang/String;
    .locals 2

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->K()Z

    move-result v0

    if-nez v0, :cond_0

    const-string p1, "Termux is not installed\nexit 1"

    return-object p1

    :cond_0
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0, p1}, Lcom/meridian/shell/MainActivity;->g(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_1

    const-string p1, "\nexit 1"

    invoke-virtual {v0, p1}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    return-object p1

    :cond_1
    sget-boolean v0, Lcom/meridian/shell/MainActivity;->z:Z

    if-eqz v0, :cond_2

    const-string p1, "A command is already running\nexit 1"

    return-object p1

    :cond_2
    const/4 v0, 0x1

    sput-boolean v0, Lcom/meridian/shell/MainActivity;->z:Z

    const/4 v0, 0x0

    :try_start_0
    iget-object v1, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v1, p1}, Lcom/meridian/shell/MainActivity;->b(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)V

    iget-object p1, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {p1}, Lcom/meridian/shell/MainActivity;->k(Lcom/meridian/shell/MainActivity;)Ljava/lang/String;

    move-result-object p1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    sput-boolean v0, Lcom/meridian/shell/MainActivity;->z:Z

    return-object p1

    :catchall_0
    move-exception p1

    sput-boolean v0, Lcom/meridian/shell/MainActivity;->z:Z

    throw p1
.end method


# virtual methods
.method public appId()Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v0}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public appInstalled(Ljava/lang/String;)Z
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    const/4 v0, 0x0

    if-eqz p1, :cond_1

    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v1

    if-nez v1, :cond_0

    goto :goto_0

    :cond_0
    :try_start_0
    iget-object v1, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v1}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v1

    invoke-virtual {v1, p1, v0}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    const/4 p1, 0x1

    return p1

    :catch_0
    :cond_1
    :goto_0
    return v0
.end method

.method public askNet(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 22
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    move-object/from16 v1, p0

    move-object/from16 v0, p1

    const-string v2, "answer"

    const-string v3, "application/json"

    const-string v4, ":generateContent"

    const-string v5, "That Groq model is shut down. Asked openai/gpt-oss-120b instead. "

    const-string v6, "Bearer "

    const-string v7, "/chat/completions"

    const-string v8, "/messages"

    if-eqz p2, :cond_0

    invoke-virtual/range {p2 .. p2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v9}, Ljava/lang/String;->length()I

    move-result v9

    if-nez v9, :cond_1

    :cond_0
    move-object v5, v1

    goto/16 :goto_1c

    :cond_1
    if-eqz v0, :cond_2

    const-string v9, "https://"

    invoke-virtual {v0, v9}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v9

    if-nez v9, :cond_3

    :cond_2
    move-object v5, v1

    goto/16 :goto_1b

    :cond_3
    const-string v9, ""

    if-nez p4, :cond_4

    move-object v10, v9

    goto :goto_0

    :cond_4
    invoke-virtual/range {p4 .. p4}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v10

    :goto_0
    invoke-virtual {v10}, Ljava/lang/String;->length()I

    move-result v11

    const/4 v12, 0x0

    const/16 v13, 0x7d0

    if-le v11, v13, :cond_5

    invoke-virtual {v10, v12, v13}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v10

    :cond_5
    iget-object v11, v1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v13, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v11}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    invoke-virtual/range {p1 .. p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v11

    const-string v13, "/+$"

    invoke-virtual {v11, v13, v9}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v11

    const-string v13, "(?i)/chat/completions$"

    invoke-virtual {v11, v13, v9}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v11

    const-string v13, "(?i)/messages$"

    invoke-virtual {v11, v13, v9}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v11

    const-string v13, "(?i)https://api\\.openai\\.com"

    invoke-virtual {v11, v13}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v13

    if-eqz v13, :cond_6

    const-string v11, "https://api.openai.com/v1"

    goto :goto_1

    :cond_6
    const-string v13, "(?i)https://api\\.groq\\.com"

    invoke-virtual {v11, v13}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v13

    if-eqz v13, :cond_7

    const-string v11, "https://api.groq.com/openai/v1"

    goto :goto_1

    :cond_7
    const-string v13, "(?i)https://openrouter\\.ai"

    invoke-virtual {v11, v13}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v13

    if-eqz v13, :cond_8

    const-string v11, "https://openrouter.ai/api/v1"

    goto :goto_1

    :cond_8
    const-string v13, "(?i)https://api\\.anthropic\\.com"

    invoke-virtual {v11, v13}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v13

    if-eqz v13, :cond_9

    const-string v11, "https://api.anthropic.com/v1"

    goto :goto_1

    :cond_9
    const-string v13, "(?i)https://generativelanguage\\.googleapis\\.com"

    invoke-virtual {v11, v13}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v13

    if-eqz v13, :cond_a

    const-string v11, "https://generativelanguage.googleapis.com/v1beta/openai"

    :cond_a
    :goto_1
    iget-object v13, v1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v13}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    :try_start_0
    new-instance v14, Ljava/net/URL;

    invoke-direct {v14, v0}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-virtual {v14}, Ljava/net/URL;->getHost()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v0

    const-string v14, "google.com"

    invoke-virtual {v0, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v14

    if-nez v14, :cond_f

    const-string v14, "www.google.com"

    invoke-virtual {v0, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v14

    if-nez v14, :cond_f

    const-string v14, "gemini.google.com"

    invoke-virtual {v0, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v14

    if-eqz v14, :cond_b

    goto :goto_3

    :cond_b
    const-string v14, "openai.com"

    invoke-virtual {v0, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v14

    if-nez v14, :cond_e

    const-string v14, "www.openai.com"

    invoke-virtual {v0, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v14

    if-nez v14, :cond_e

    const-string v14, "platform.openai.com"

    invoke-virtual {v0, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v14

    if-nez v14, :cond_e

    const-string v14, "chatgpt.com"

    invoke-virtual {v0, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v14

    if-eqz v14, :cond_c

    goto :goto_2

    :cond_c
    const-string v14, "claude.ai"

    invoke-virtual {v0, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v14

    if-nez v14, :cond_d

    const-string v14, "www.anthropic.com"

    invoke-virtual {v0, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v14

    if-nez v14, :cond_d

    const-string v14, "console.anthropic.com"

    invoke-virtual {v0, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_10

    :cond_d
    const-string v0, "That is the website. Open Key and press Anthropic, then paste your Anthropic key."

    goto :goto_4

    :cond_e
    :goto_2
    const-string v0, "That is the website. Open Key and press OpenAI, then paste your OpenAI key."

    goto :goto_4

    :cond_f
    :goto_3
    const-string v0, "google.com is a website, not an API. Open Key and press Gemini, then paste your Google key."
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    goto :goto_4

    :catch_0
    :cond_10
    const/4 v0, 0x0

    :goto_4
    const-string v14, "}"

    const-string v15, "{\"error\":"

    if-eqz v0, :cond_11

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2, v15}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-static {v0}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v14}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0

    :cond_11
    iget-object v0, v1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v0, "generativelanguage.googleapis.com"

    invoke-virtual {v11, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v16

    const-string v12, "anthropic"

    const-string v13, "gemini"

    move-object/from16 p1, v14

    if-eqz v16, :cond_12

    const-string v14, "(?i).*/openai$"

    invoke-virtual {v11, v14}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v14

    if-nez v14, :cond_12

    move-object v14, v13

    goto :goto_5

    :cond_12
    const-string v14, "api.anthropic.com"

    invoke-virtual {v11, v14}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v14

    if-eqz v14, :cond_13

    move-object v14, v12

    goto :goto_5

    :cond_13
    const-string v14, "openai"

    :goto_5
    if-nez p3, :cond_14

    move-object/from16 v16, v9

    goto :goto_6

    :cond_14
    invoke-virtual/range {p3 .. p3}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v16

    :goto_6
    invoke-virtual/range {v16 .. v16}, Ljava/lang/String;->length()I

    move-result v17

    const-string v18, "openai/gpt-oss-120b"

    move-object/from16 v19, v15

    const-string v15, "api.groq.com"

    if-nez v17, :cond_15

    invoke-virtual {v13, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v16

    if-eqz v16, :cond_16

    const-string v16, "gemini-2.0-flash"

    :cond_15
    :goto_7
    move-object/from16 v0, v16

    goto :goto_8

    :cond_16
    invoke-virtual {v11, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_17

    const-string v16, "gemini-3.8-flash"

    goto :goto_7

    :cond_17
    invoke-virtual {v12, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_18

    const-string v16, "claude-haiku-5-5"

    goto :goto_7

    :cond_18
    const-string v0, "api.openai.com"

    invoke-virtual {v11, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_19

    const-string v16, "gpt-6-luna"

    goto :goto_7

    :cond_19
    invoke-virtual {v11, v15}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_1a

    move-object/from16 v0, v18

    goto :goto_8

    :cond_1a
    const-string v0, "{\"error\":\"Write the model name on the Key page.\"}"

    return-object v0

    :goto_8
    invoke-virtual {v11, v15}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v15

    move-object/from16 v16, v5

    if-eqz v15, :cond_1b

    sget-object v15, Lcom/meridian/shell/MainActivity;->H:Ljava/util/List;

    invoke-interface {v15, v0}, Ljava/util/List;->contains(Ljava/lang/Object;)Z

    move-result v15

    if-eqz v15, :cond_1b

    move-object/from16 v15, v18

    const/4 v0, 0x1

    goto :goto_9

    :cond_1b
    move-object v15, v0

    const/4 v0, 0x0

    :goto_9
    iget-object v5, v1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v5}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    invoke-static {v10}, Lcom/meridian/shell/MainActivity;->u(Ljava/lang/String;)Z

    move-result v5

    if-eqz v5, :cond_1c

    new-instance v5, Ljava/lang/StringBuilder;

    move-object/from16 v17, v2

    const-string v2, "Answer the user\'s question in plain sentences. Start with ANSWER: and then the answer itself. Do not add a shell command. Do not use curl. Do not tell the user to look it up. Task: "

    invoke-direct {v5, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v5, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    goto :goto_a

    :cond_1c
    move-object/from16 v17, v2

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v5, "The user is on an Android phone, in Termux. If they want something installed or built, reply with shell commands only, one per line, no markdown. If they ask a question, start with ANSWER: and a short reply. Do not invent live numbers such as today\'s weather. For weather only, after the answer add one line: curl -fsS \"https://wttr.in/PLACE?format=3\". Task: "

    invoke-direct {v2, v5}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    :goto_a
    :try_start_1
    new-instance v5, Lorg/json/JSONObject;

    invoke-direct {v5}, Lorg/json/JSONObject;-><init>()V

    invoke-virtual {v13, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v18

    if-eqz v18, :cond_1e

    new-instance v7, Ljava/net/URL;

    invoke-virtual {v11, v4}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v8

    if-eqz v8, :cond_1d

    goto :goto_b

    :cond_1d
    new-instance v8, Ljava/lang/StringBuilder;

    invoke-direct {v8}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v8, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v11, "/models/"

    invoke-virtual {v8, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v15}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v11

    :goto_b
    invoke-direct {v7, v11}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    new-instance v4, Lorg/json/JSONArray;

    invoke-direct {v4}, Lorg/json/JSONArray;-><init>()V

    new-instance v8, Lorg/json/JSONObject;

    invoke-direct {v8}, Lorg/json/JSONObject;-><init>()V

    const-string v11, "text"

    invoke-virtual {v8, v11, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v4, v8}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2}, Lorg/json/JSONObject;-><init>()V

    const-string v8, "parts"

    invoke-virtual {v2, v8, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    new-instance v4, Lorg/json/JSONArray;

    invoke-direct {v4}, Lorg/json/JSONArray;-><init>()V

    invoke-virtual {v4, v2}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    const-string v2, "contents"

    invoke-virtual {v5, v2, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move/from16 p4, v0

    move-object/from16 v21, v6

    move-object/from16 v20, v9

    move-object/from16 v18, v10

    goto/16 :goto_e

    :catchall_0
    move-exception v0

    move-object v5, v1

    :goto_c
    const/4 v13, 0x0

    goto/16 :goto_1a

    :catch_1
    move-exception v0

    move-object/from16 v4, p1

    move-object v5, v1

    :goto_d
    move-object/from16 v3, v19

    const/4 v13, 0x0

    goto/16 :goto_18

    :cond_1e
    invoke-virtual {v12, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    move/from16 p4, v0

    const-string v0, "messages"

    move-object/from16 v18, v10

    const-string v10, "content"

    move-object/from16 v20, v9

    const-string v9, "user"

    const-string v1, "role"

    move-object/from16 v21, v6

    const-string v6, "model"

    if-eqz v4, :cond_1f

    :try_start_2
    new-instance v7, Ljava/net/URL;

    invoke-virtual {v11, v8}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-direct {v7, v4}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-virtual {v5, v6, v15}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v4, "max_tokens"

    const/16 v6, 0x320

    invoke-virtual {v5, v4, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    new-instance v4, Lorg/json/JSONArray;

    invoke-direct {v4}, Lorg/json/JSONArray;-><init>()V

    new-instance v6, Lorg/json/JSONObject;

    invoke-direct {v6}, Lorg/json/JSONObject;-><init>()V

    invoke-virtual {v6, v1, v9}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v6, v10, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v4, v6}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    invoke-virtual {v5, v0, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    goto :goto_e

    :catchall_1
    move-exception v0

    const/4 v13, 0x0

    move-object/from16 v5, p0

    goto/16 :goto_1a

    :catch_2
    move-exception v0

    move-object/from16 v5, p0

    move-object/from16 v4, p1

    goto :goto_d

    :cond_1f
    :try_start_3
    new-instance v4, Ljava/net/URL;

    invoke-virtual {v11, v7}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v7

    invoke-direct {v4, v7}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-virtual {v5, v6, v15}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    new-instance v6, Lorg/json/JSONArray;

    invoke-direct {v6}, Lorg/json/JSONArray;-><init>()V

    new-instance v7, Lorg/json/JSONObject;

    invoke-direct {v7}, Lorg/json/JSONObject;-><init>()V

    invoke-virtual {v7, v1, v9}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v7, v10, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v6, v7}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    invoke-virtual {v5, v0, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-object v7, v4

    :goto_e
    invoke-virtual {v7}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object v0

    move-object v1, v0

    check-cast v1, Ljava/net/HttpURLConnection;
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_2
    .catchall {:try_start_3 .. :try_end_3} :catchall_4

    const/16 v0, 0x2710

    :try_start_4
    invoke-virtual {v1, v0}, Ljava/net/URLConnection;->setConnectTimeout(I)V

    const v0, 0x9c40

    invoke-virtual {v1, v0}, Ljava/net/URLConnection;->setReadTimeout(I)V

    const-string v0, "POST"

    invoke-virtual {v1, v0}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    const/4 v0, 0x1

    invoke-virtual {v1, v0}, Ljava/net/URLConnection;->setDoOutput(Z)V

    const-string v0, "Content-Type"

    invoke-virtual {v1, v0, v3}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    const-string v0, "Accept"

    invoke-virtual {v1, v0, v3}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v13, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_8
    .catchall {:try_start_4 .. :try_end_4} :catchall_2

    if-eqz v0, :cond_20

    :try_start_5
    const-string v0, "x-goog-api-key"

    invoke-virtual/range {p2 .. p2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v0, v2}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_5} :catch_3
    .catchall {:try_start_5 .. :try_end_5} :catchall_2

    goto :goto_11

    :catchall_2
    move-exception v0

    move-object/from16 v5, p0

    :goto_f
    move-object v13, v1

    goto/16 :goto_1a

    :catch_3
    move-exception v0

    move-object/from16 v5, p0

    :goto_10
    move-object/from16 v4, p1

    move-object v13, v1

    move-object/from16 v3, v19

    goto/16 :goto_18

    :cond_20
    :try_start_6
    invoke-virtual {v12, v14}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0
    :try_end_6
    .catch Ljava/lang/Exception; {:try_start_6 .. :try_end_6} :catch_8
    .catchall {:try_start_6 .. :try_end_6} :catchall_2

    if-eqz v0, :cond_21

    :try_start_7
    const-string v0, "x-api-key"

    invoke-virtual/range {p2 .. p2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v0, v2}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    const-string v0, "anthropic-version"

    const-string v2, "2023-06-01"

    invoke-virtual {v1, v0, v2}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V
    :try_end_7
    .catch Ljava/lang/Exception; {:try_start_7 .. :try_end_7} :catch_3
    .catchall {:try_start_7 .. :try_end_7} :catchall_2

    goto :goto_11

    :cond_21
    :try_start_8
    const-string v0, "Authorization"

    new-instance v2, Ljava/lang/StringBuilder;

    move-object/from16 v3, v21

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual/range {p2 .. p2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v0, v2}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    :goto_11
    invoke-virtual {v5}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    sget-object v2, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v0, v2}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v0

    array-length v2, v0

    invoke-virtual {v1, v2}, Ljava/net/HttpURLConnection;->setFixedLengthStreamingMode(I)V

    invoke-virtual {v1}, Ljava/net/URLConnection;->getOutputStream()Ljava/io/OutputStream;

    move-result-object v2

    invoke-virtual {v2, v0}, Ljava/io/OutputStream;->write([B)V

    invoke-virtual {v2}, Ljava/io/OutputStream;->close()V

    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v0
    :try_end_8
    .catch Ljava/lang/Exception; {:try_start_8 .. :try_end_8} :catch_8
    .catchall {:try_start_8 .. :try_end_8} :catchall_2

    const/16 v2, 0x12c

    const/16 v3, 0xc8

    if-lt v0, v3, :cond_22

    if-ge v0, v2, :cond_22

    :try_start_9
    invoke-virtual {v1}, Ljava/net/URLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v4
    :try_end_9
    .catch Ljava/lang/Exception; {:try_start_9 .. :try_end_9} :catch_3
    .catchall {:try_start_9 .. :try_end_9} :catchall_2

    :goto_12
    move-object/from16 v5, p0

    goto :goto_13

    :cond_22
    :try_start_a
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getErrorStream()Ljava/io/InputStream;

    move-result-object v4
    :try_end_a
    .catch Ljava/lang/Exception; {:try_start_a .. :try_end_a} :catch_8
    .catchall {:try_start_a .. :try_end_a} :catchall_2

    goto :goto_12

    :goto_13
    :try_start_b
    iget-object v6, v5, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v6, v4}, Lcom/meridian/shell/MainActivity;->e(Lcom/meridian/shell/MainActivity;Ljava/io/InputStream;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v7}, Ljava/net/URL;->toString()Ljava/lang/String;

    move-result-object v6

    const-string v7, "\\?.*"

    move-object/from16 v8, v20

    invoke-virtual {v6, v7, v8}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6
    :try_end_b
    .catch Ljava/lang/Exception; {:try_start_b .. :try_end_b} :catch_7
    .catchall {:try_start_b .. :try_end_b} :catchall_3

    if-lt v0, v3, :cond_26

    if-lt v0, v2, :cond_23

    goto :goto_15

    :cond_23
    :try_start_c
    iget-object v0, v5, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2, v4}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    invoke-static {v0, v2}, Lcom/meridian/shell/MainActivity;->f(Lcom/meridian/shell/MainActivity;Lorg/json/JSONObject;)Ljava/lang/String;

    move-result-object v2

    move-object/from16 v10, v18

    invoke-static {v0, v2, v10}, Lcom/meridian/shell/MainActivity;->d(Lcom/meridian/shell/MainActivity;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-eqz p4, :cond_25

    const-string v2, "\"error\""

    invoke-virtual {v0, v2}, Ljava/lang/String;->indexOf(Ljava/lang/String;)I

    move-result v2

    if-gez v2, :cond_25

    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2, v0}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    const-string v0, "That Groq model is shut down. Asked openai/gpt-oss-120b instead."

    move-object/from16 v3, v17

    invoke-virtual {v2, v3, v8}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/String;->length()I

    move-result v6

    if-nez v6, :cond_24

    goto :goto_14

    :cond_24
    move-object/from16 v0, v16

    invoke-virtual {v0, v4}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    :goto_14
    invoke-virtual {v2, v3, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v2}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0
    :try_end_c
    .catch Ljava/lang/Exception; {:try_start_c .. :try_end_c} :catch_4
    .catchall {:try_start_c .. :try_end_c} :catchall_3

    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->disconnect()V

    return-object v0

    :catchall_3
    move-exception v0

    goto/16 :goto_f

    :catch_4
    move-exception v0

    goto/16 :goto_10

    :cond_25
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->disconnect()V

    return-object v0

    :cond_26
    :goto_15
    :try_start_d
    new-instance v2, Ljava/lang/StringBuilder;
    :try_end_d
    .catch Ljava/lang/Exception; {:try_start_d .. :try_end_d} :catch_7
    .catchall {:try_start_d .. :try_end_d} :catchall_3

    move-object/from16 v3, v19

    :try_start_e
    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    iget-object v7, v5, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v7, v0, v4, v6}, Lcom/meridian/shell/MainActivity;->a(Lcom/meridian/shell/MainActivity;ILjava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    :try_end_e
    .catch Ljava/lang/Exception; {:try_start_e .. :try_end_e} :catch_6
    .catchall {:try_start_e .. :try_end_e} :catchall_3

    move-object/from16 v4, p1

    :try_start_f
    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0
    :try_end_f
    .catch Ljava/lang/Exception; {:try_start_f .. :try_end_f} :catch_5
    .catchall {:try_start_f .. :try_end_f} :catchall_3

    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->disconnect()V

    return-object v0

    :catch_5
    move-exception v0

    :goto_16
    move-object v13, v1

    goto :goto_18

    :catch_6
    move-exception v0

    move-object/from16 v4, p1

    goto :goto_16

    :catch_7
    move-exception v0

    :goto_17
    move-object/from16 v4, p1

    move-object/from16 v3, v19

    goto :goto_16

    :catch_8
    move-exception v0

    move-object/from16 v5, p0

    goto :goto_17

    :catchall_4
    move-exception v0

    move-object/from16 v5, p0

    goto/16 :goto_c

    :goto_18
    :try_start_10
    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v1

    if-nez v1, :cond_27

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/Class;->getSimpleName()Ljava/lang/String;

    move-result-object v0

    goto :goto_19

    :catchall_5
    move-exception v0

    goto :goto_1a

    :cond_27
    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    :goto_19
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-static {v0}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0
    :try_end_10
    .catchall {:try_start_10 .. :try_end_10} :catchall_5

    if-eqz v13, :cond_28

    invoke-virtual {v13}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_28
    return-object v0

    :goto_1a
    if-eqz v13, :cond_29

    invoke-virtual {v13}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_29
    throw v0

    :goto_1b
    const-string v0, "{\"error\":\"The address must start with https://\"}"

    return-object v0

    :goto_1c
    const-string v0, "{\"error\":\"No API key saved.\"}"

    return-object v0
.end method

.method public askNetStart(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 9
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    new-instance v0, Ljava/lang/Thread;

    new-instance v8, Lcom/meridian/shell/H;

    move-object v1, v8

    move-object v2, p0

    move-object v3, p2

    move-object v4, p3

    move-object v5, p4

    move-object v6, p5

    move-object v7, p1

    invoke-direct/range {v1 .. v7}, Lcom/meridian/shell/H;-><init>(Lcom/meridian/shell/MainActivity$Deck;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    const-string p1, "meridian-ask"

    invoke-direct {v0, v8, p1}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/lang/Thread;->start()V

    return-void
.end method

.method public askTermuxPermission()Ljava/lang/String;
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->K()Z

    move-result v0

    if-nez v0, :cond_0

    const-string v0, "missing"

    return-object v0

    :cond_0
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const/4 v1, 0x1

    invoke-virtual {v0, v1}, Lcom/meridian/shell/MainActivity;->n(Z)Z

    move-result v0

    if-eqz v0, :cond_1

    const-string v0, "granted"

    goto :goto_0

    :cond_1
    const-string v0, "asked"

    :goto_0
    return-object v0
.end method

.method public bond()Ljava/lang/String;
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->K()Z

    move-result v0

    if-nez v0, :cond_0

    const-string v0, "missing"

    return-object v0

    :cond_0
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->t()Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "setup"

    return-object v0

    :cond_1
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->s()Z

    move-result v0

    if-nez v0, :cond_2

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Lcom/meridian/shell/MainActivity;->n(Z)Z

    const-string v0, "ask"

    return-object v0

    :cond_2
    const-string v0, "termux"

    return-object v0
.end method

.method public cancelJob()Ljava/lang/String;
    .locals 6
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    monitor-enter v1

    :try_start_0
    sget-boolean v2, Lcom/meridian/shell/MainActivity;->y:Z

    const/4 v3, 0x0

    if-eqz v2, :cond_0

    monitor-exit v1

    move v0, v3

    goto :goto_1

    :catchall_0
    move-exception v0

    goto :goto_4

    :cond_0
    sget v2, Lcom/meridian/shell/MainActivity;->w:I

    monitor-exit v1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    const-string v4, "p=$(cat \"$HOME/.meridian/pid\" 2>/dev/null) || exit 0; [ -n \"$p\" ] || exit 0; for d in /proc/[0-9]*; do pp=$(awk \'/^PPid:/{print $2}\' \"$d/status\" 2>/dev/null) || continue; [ \"$pp\" = \"$p\" ] && kill -TERM \"$(basename \"$d\")\" 2>/dev/null; done; kill -TERM \"$p\" 2>/dev/null; sleep 1; kill -KILL \"$p\" 2>/dev/null; exit 0"

    const/4 v5, 0x1

    invoke-static {v4, v5}, Lcom/meridian/shell/MainActivity;->L(Ljava/lang/String;Z)Landroid/content/Intent;

    move-result-object v4

    invoke-virtual {v0, v4}, Lcom/meridian/shell/MainActivity;->F(Landroid/content/Intent;)Z

    move-result v0

    monitor-enter v1

    :try_start_1
    sget v4, Lcom/meridian/shell/MainActivity;->w:I

    if-ne v2, v4, :cond_1

    sget-boolean v2, Lcom/meridian/shell/MainActivity;->y:Z

    if-nez v2, :cond_1

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    sget-object v4, Lcom/meridian/shell/MainActivity;->v:Ljava/lang/String;

    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v4, "\n[stopped by you]"

    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    sput-object v2, Lcom/meridian/shell/MainActivity;->v:Ljava/lang/String;

    const/16 v2, 0x82

    sput v2, Lcom/meridian/shell/MainActivity;->x:I

    sput-boolean v5, Lcom/meridian/shell/MainActivity;->y:Z

    sget v2, Lcom/meridian/shell/MainActivity;->w:I

    add-int/2addr v2, v5

    sput v2, Lcom/meridian/shell/MainActivity;->w:I

    invoke-virtual {v1}, Ljava/lang/Object;->notifyAll()V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_1

    goto :goto_0

    :catchall_1
    move-exception v0

    goto :goto_3

    :cond_1
    :goto_0
    :try_start_2
    sget-object v2, Lcom/meridian/shell/MainActivity;->A:Ljava/net/ServerSocket;

    if-eqz v2, :cond_2

    sget-object v2, Lcom/meridian/shell/MainActivity;->A:Ljava/net/ServerSocket;

    invoke-virtual {v2}, Ljava/net/ServerSocket;->close()V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    :catch_0
    :cond_2
    :try_start_3
    monitor-exit v1
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    :goto_1
    sput-boolean v3, Lcom/meridian/shell/MainActivity;->z:Z

    if-eqz v0, :cond_3

    const-string v0, "ok"

    goto :goto_2

    :cond_3
    const-string v0, "none"

    :goto_2
    return-object v0

    :goto_3
    :try_start_4
    monitor-exit v1
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_1

    throw v0

    :goto_4
    :try_start_5
    monitor-exit v1
    :try_end_5
    .catchall {:try_start_5 .. :try_end_5} :catchall_0

    throw v0
.end method

.method public clip(Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v1, "clipboard"

    invoke-virtual {v0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/content/ClipboardManager;

    if-eqz v0, :cond_1

    if-nez p1, :cond_0

    goto :goto_0

    :cond_0
    const-string v1, "meridian"

    invoke-static {v1, p1}, Landroid/content/ClipData;->newPlainText(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Landroid/content/ClipData;

    move-result-object p1

    invoke-virtual {v0, p1}, Landroid/content/ClipboardManager;->setPrimaryClip(Landroid/content/ClipData;)V

    :cond_1
    :goto_0
    return-void
.end method

.method public entries(Ljava/lang/String;)Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0, p1}, Lcom/meridian/shell/MainActivity;->h(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    if-nez p1, :cond_0

    const-string p1, "That path is outside the Termux home, so nothing was done\nexit 1"

    return-object p1

    :cond_0
    const-string v0, "ls -1p --color=never "

    invoke-virtual {v0, p1}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/meridian/shell/MainActivity$Deck;->run(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    return-object p1
.end method

.method public firstConnect(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->K()Z

    move-result v0

    if-nez v0, :cond_0

    const-string p1, "missing"

    return-object p1

    :cond_0
    if-eqz p1, :cond_3

    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v0

    if-eqz v0, :cond_3

    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v0

    const/16 v1, 0x7d0

    if-le v0, v1, :cond_1

    goto :goto_1

    :cond_1
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v1, Lcom/meridian/shell/L;

    invoke-direct {v1, p0, p1, p2}, Lcom/meridian/shell/L;-><init>(Lcom/meridian/shell/MainActivity$Deck;Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    iget-object p1, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {p1}, Lcom/meridian/shell/MainActivity;->s()Z

    move-result p1

    if-eqz p1, :cond_2

    const-string p1, "open"

    goto :goto_0

    :cond_2
    const-string p1, "asked"

    :goto_0
    return-object p1

    :cond_3
    :goto_1
    const-string p1, "refused"

    return-object p1
.end method

.method public haptic()V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v1, Lcom/meridian/shell/C;

    invoke-direct {v1, p0}, Lcom/meridian/shell/C;-><init>(Lcom/meridian/shell/MainActivity$Deck;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public hideKeyboard()V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v1, Lcom/meridian/shell/P;

    invoke-direct {v1, p0}, Lcom/meridian/shell/P;-><init>(Lcom/meridian/shell/MainActivity$Deck;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public jobStatus()Ljava/lang/String;
    .locals 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    :try_start_0
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    monitor-enter v1
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :try_start_1
    sget-boolean v2, Lcom/meridian/shell/MainActivity;->y:Z

    sget-object v3, Lcom/meridian/shell/MainActivity;->v:Ljava/lang/String;

    sget v4, Lcom/meridian/shell/MainActivity;->x:I

    monitor-exit v1
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    if-eqz v2, :cond_0

    const/4 v1, 0x0

    :try_start_2
    sput-boolean v1, Lcom/meridian/shell/MainActivity;->z:Z

    :cond_0
    const-string v1, "done"

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    invoke-static {v3}, Lcom/meridian/shell/MainActivity;->o(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    if-eqz v2, :cond_1

    const-string v2, "out"

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, "\nexit "

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v2, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    goto :goto_0

    :cond_1
    const-string v2, "out"

    invoke-virtual {v0, v2, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    :goto_0
    const-string v1, "code"

    invoke-virtual {v0, v1, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    invoke-virtual {v0}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0

    return-object v0

    :catchall_0
    move-exception v0

    :try_start_3
    monitor-exit v1
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    :try_start_4
    throw v0
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_0

    :catch_0
    const-string v0, "{\"done\":true,\"out\":\"status error\",\"code\":1}"

    return-object v0
.end method

.method public keepAwake(Z)V
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    new-instance v1, Lcom/meridian/shell/r;

    const/4 v2, 0x0

    invoke-direct {v1, v0, p1, v2}, Lcom/meridian/shell/r;-><init>(Lcom/meridian/shell/MainActivity;ZI)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public loadPlatforms()Ljava/lang/String;
    .locals 9
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    new-instance v1, Ljava/io/File;

    invoke-virtual {v0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object v0

    const-string v2, "api-platforms.bin"

    invoke-direct {v1, v0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v1}, Ljava/io/File;->isFile()Z

    move-result v0

    const-string v2, "{}"

    if-eqz v0, :cond_7

    invoke-virtual {v1}, Ljava/io/File;->length()J

    move-result-wide v3

    const-wide/16 v5, 0xd

    cmp-long v0, v3, v5

    if-ltz v0, :cond_7

    invoke-virtual {v1}, Ljava/io/File;->length()J

    move-result-wide v3

    const-wide/32 v5, 0x10000

    cmp-long v0, v3, v5

    if-lez v0, :cond_0

    goto/16 :goto_5

    :cond_0
    const/4 v0, 0x0

    :try_start_0
    new-instance v3, Ljava/io/FileInputStream;

    invoke-direct {v3, v1}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_3
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    :try_start_1
    invoke-virtual {v1}, Ljava/io/File;->length()J

    move-result-wide v0

    long-to-int v0, v0

    new-array v1, v0, [B

    const/4 v4, 0x0

    move v5, v4

    :goto_0
    if-ge v5, v0, :cond_2

    sub-int v6, v0, v5

    invoke-virtual {v3, v1, v5, v6}, Ljava/io/FileInputStream;->read([BII)I

    move-result v6
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    if-gez v6, :cond_1

    goto :goto_1

    :cond_1
    add-int/2addr v5, v6

    goto :goto_0

    :catchall_0
    move-exception v0

    goto :goto_3

    :catch_0
    move-object v0, v3

    goto :goto_4

    :cond_2
    :goto_1
    const/16 v0, 0xd

    if-ge v5, v0, :cond_4

    :cond_3
    :goto_2
    :try_start_2
    invoke-virtual {v3}, Ljava/io/FileInputStream;->close()V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_4

    goto :goto_5

    :cond_4
    const/16 v0, 0xc

    :try_start_3
    invoke-static {v1, v4, v0}, Ljava/util/Arrays;->copyOfRange([BII)[B

    move-result-object v6

    invoke-static {v1, v0, v5}, Ljava/util/Arrays;->copyOfRange([BII)[B

    move-result-object v0

    const-string v1, "AES/GCM/NoPadding"

    invoke-static {v1}, Ljavax/crypto/Cipher;->getInstance(Ljava/lang/String;)Ljavax/crypto/Cipher;

    move-result-object v1

    invoke-static {}, Lcom/meridian/shell/MainActivity;->A()Ljavax/crypto/SecretKey;

    move-result-object v5

    new-instance v7, Ljavax/crypto/spec/GCMParameterSpec;

    const/16 v8, 0x80

    invoke-direct {v7, v8, v6}, Ljavax/crypto/spec/GCMParameterSpec;-><init>(I[B)V

    const/4 v6, 0x2

    invoke-virtual {v1, v6, v5, v7}, Ljavax/crypto/Cipher;->init(ILjava/security/Key;Ljava/security/spec/AlgorithmParameterSpec;)V

    new-instance v5, Ljava/lang/String;

    invoke-virtual {v1, v0}, Ljavax/crypto/Cipher;->doFinal([B)[B

    move-result-object v0

    sget-object v1, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v5, v0, v1}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    invoke-virtual {v5}, Ljava/lang/String;->length()I

    move-result v0

    if-eqz v0, :cond_3

    invoke-virtual {v5, v4}, Ljava/lang/String;->charAt(I)C

    move-result v0
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_0
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    const/16 v1, 0x7b

    if-eq v0, v1, :cond_5

    goto :goto_2

    :cond_5
    :try_start_4
    invoke-virtual {v3}, Ljava/io/FileInputStream;->close()V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_1

    :catch_1
    move-object v2, v5

    goto :goto_5

    :catchall_1
    move-exception v1

    move-object v3, v0

    move-object v0, v1

    :goto_3
    if-eqz v3, :cond_6

    :try_start_5
    invoke-virtual {v3}, Ljava/io/FileInputStream;->close()V
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_5} :catch_2

    :catch_2
    :cond_6
    throw v0

    :catch_3
    :goto_4
    if-eqz v0, :cond_7

    :try_start_6
    invoke-virtual {v0}, Ljava/io/FileInputStream;->close()V
    :try_end_6
    .catch Ljava/lang/Exception; {:try_start_6 .. :try_end_6} :catch_4

    :catch_4
    :cond_7
    :goto_5
    return-object v2
.end method

.method public makeDir(Ljava/lang/String;)Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0, p1}, Lcom/meridian/shell/MainActivity;->h(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    if-nez p1, :cond_0

    const-string p1, "That path is outside the Termux home, so nothing was done\nexit 1"

    return-object p1

    :cond_0
    const-string v0, "mkdir -p -- "

    invoke-virtual {v0, p1}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/meridian/shell/MainActivity$Deck;->run(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    return-object p1
.end method

.method public markLinked()V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    const/4 v1, 0x1

    invoke-virtual {v0, v1}, Lcom/meridian/shell/MainActivity;->G(Z)V

    return-void
.end method

.method public meshConfig()Ljava/lang/String;
    .locals 7
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    const-string v0, "{}"

    const/4 v1, 0x0

    :try_start_0
    iget-object v2, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v2}, Landroid/content/Context;->getAssets()Landroid/content/res/AssetManager;

    move-result-object v2

    const-string v3, "www/config.json"

    invoke-virtual {v2, v3}, Landroid/content/res/AssetManager;->open(Ljava/lang/String;)Ljava/io/InputStream;

    move-result-object v1

    const/16 v2, 0x1000

    new-array v3, v2, [B

    const/4 v4, 0x0

    move v5, v4

    :goto_0
    if-ge v5, v2, :cond_2

    rsub-int v6, v5, 0x1000

    invoke-virtual {v1, v3, v5, v6}, Ljava/io/InputStream;->read([BII)I

    move-result v6
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_3
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-gez v6, :cond_0

    goto :goto_1

    :cond_0
    if-nez v6, :cond_1

    goto :goto_1

    :cond_1
    add-int/2addr v5, v6

    goto :goto_0

    :catchall_0
    move-exception v0

    goto :goto_2

    :cond_2
    :goto_1
    if-gtz v5, :cond_4

    if-eqz v1, :cond_3

    :try_start_1
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0

    :catch_0
    :cond_3
    return-object v0

    :cond_4
    :try_start_2
    new-instance v2, Ljava/lang/String;

    sget-object v6, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v2, v3, v4, v5, v6}, Ljava/lang/String;-><init>([BIILjava/nio/charset/Charset;)V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_3
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    if-eqz v1, :cond_5

    :try_start_3
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_1

    :catch_1
    :cond_5
    return-object v2

    :goto_2
    if-eqz v1, :cond_6

    :try_start_4
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_2

    :catch_2
    :cond_6
    throw v0

    :catch_3
    if-eqz v1, :cond_7

    :try_start_5
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_5} :catch_4

    :catch_4
    :cond_7
    return-object v0
.end method

.method public meshReadPage(Ljava/lang/String;)Ljava/lang/String;
    .locals 9
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    const-string v0, "https"

    const-string v1, "That page returned "

    const-string v2, "That page could not be read."

    if-nez p1, :cond_0

    return-object v2

    :cond_0
    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v3

    if-eqz v3, :cond_f

    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v3

    const/16 v4, 0x12c

    if-le v3, v4, :cond_1

    goto/16 :goto_6

    :cond_1
    const-string v3, "https://"

    invoke-virtual {p1, v3}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v3

    if-nez v3, :cond_2

    const-string v3, "http://"

    invoke-virtual {p1, v3}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v3

    if-nez v3, :cond_2

    return-object v2

    :cond_2
    const/4 v3, 0x0

    :try_start_0
    new-instance v5, Ljava/net/URL;

    invoke-direct {v5, p1}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-virtual {v5}, Ljava/net/URL;->getProtocol()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_1
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    const-string v6, "http"

    if-nez p1, :cond_3

    :try_start_1
    invoke-virtual {v5}, Ljava/net/URL;->getProtocol()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v6, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-nez p1, :cond_3

    return-object v2

    :catchall_0
    move-exception p1

    goto/16 :goto_4

    :cond_3
    invoke-virtual {v5}, Ljava/net/URL;->getHost()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Lcom/meridian/shell/MainActivity;->m(Ljava/lang/String;)Z

    move-result p1

    if-nez p1, :cond_4

    return-object v2

    :cond_4
    invoke-virtual {v5}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object p1

    check-cast p1, Ljava/net/HttpURLConnection;
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    const/16 v3, 0x1f40

    :try_start_2
    invoke-virtual {p1, v3}, Ljava/net/URLConnection;->setConnectTimeout(I)V

    invoke-virtual {p1, v3}, Ljava/net/URLConnection;->setReadTimeout(I)V

    const/4 v3, 0x1

    invoke-virtual {p1, v3}, Ljava/net/HttpURLConnection;->setInstanceFollowRedirects(Z)V

    const-string v3, "User-Agent"

    const-string v5, "Parallel/1.0.0"

    invoke-virtual {p1, v3, v5}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v3

    invoke-virtual {p1}, Ljava/net/URLConnection;->getURL()Ljava/net/URL;

    move-result-object v5

    if-eqz v5, :cond_d

    invoke-virtual {v5}, Ljava/net/URL;->getHost()Ljava/lang/String;

    move-result-object v7

    invoke-static {v7}, Lcom/meridian/shell/MainActivity;->m(Ljava/lang/String;)Z

    move-result v7

    if-nez v7, :cond_5

    goto/16 :goto_3

    :cond_5
    invoke-virtual {v5}, Ljava/net/URL;->getProtocol()Ljava/lang/String;

    move-result-object v7

    invoke-virtual {v0, v7}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_6

    invoke-virtual {v5}, Ljava/net/URL;->getProtocol()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v6, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    if-nez v0, :cond_6

    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->disconnect()V

    return-object v2

    :catchall_1
    move-exception v0

    move-object v3, p1

    move-object p1, v0

    goto/16 :goto_4

    :catch_0
    move-object v3, p1

    goto/16 :goto_5

    :cond_6
    const/16 v0, 0xc8

    if-lt v3, v0, :cond_c

    if-lt v3, v4, :cond_7

    goto/16 :goto_2

    :cond_7
    :try_start_3
    invoke-virtual {p1}, Ljava/net/URLConnection;->getContentType()Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_8

    sget-object v1, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-virtual {v0, v1}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v0

    const-string v1, "text/"

    invoke-virtual {v0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_8

    const-string v1, "json"

    invoke-virtual {v0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v1

    if-nez v1, :cond_8

    const-string v1, "xml"

    invoke-virtual {v0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v1

    if-nez v1, :cond_8

    const-string v1, "html"

    invoke-virtual {v0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_8

    const-string v0, "That page is not text."
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_0
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->disconnect()V

    return-object v0

    :cond_8
    :try_start_4
    invoke-virtual {p1}, Ljava/net/URLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v0

    const/16 v1, 0x1000

    new-array v1, v1, [B

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const/4 v4, 0x0

    move v5, v4

    :goto_0
    const v6, 0x30d40

    if-ge v5, v6, :cond_a

    invoke-virtual {v0, v1}, Ljava/io/InputStream;->read([B)I

    move-result v6

    if-gez v6, :cond_9

    goto :goto_1

    :cond_9
    add-int/2addr v5, v6

    new-instance v7, Ljava/lang/String;

    sget-object v8, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v7, v1, v4, v6, v8}, Ljava/lang/String;-><init>([BIILjava/nio/charset/Charset;)V

    invoke-virtual {v3, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    goto :goto_0

    :cond_a
    :goto_1
    invoke-virtual {v0}, Ljava/io/InputStream;->close()V

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lcom/meridian/shell/MainActivity;->l(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v1

    if-nez v1, :cond_b

    const-string v0, "The page was empty."
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_0
    .catchall {:try_start_4 .. :try_end_4} :catchall_1

    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->disconnect()V

    return-object v0

    :cond_b
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->disconnect()V

    return-object v0

    :cond_c
    :goto_2
    :try_start_5
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v1, "."

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_5} :catch_0
    .catchall {:try_start_5 .. :try_end_5} :catchall_1

    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->disconnect()V

    return-object v0

    :cond_d
    :goto_3
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->disconnect()V

    return-object v2

    :goto_4
    if-eqz v3, :cond_e

    invoke-virtual {v3}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_e
    throw p1

    :catch_1
    :goto_5
    if-eqz v3, :cond_f

    invoke-virtual {v3}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_f
    :goto_6
    return-object v2
.end method

.method public meshSpeak(Ljava/lang/String;Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    if-nez p1, :cond_0

    return-void

    :cond_0
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v0

    const/16 v1, 0x190

    if-le v0, v1, :cond_1

    const/4 v0, 0x0

    invoke-virtual {p1, v0, v1}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p1

    :cond_1
    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v0

    if-nez v0, :cond_2

    return-void

    :cond_2
    if-nez p2, :cond_3

    const-string p2, ""

    :cond_3
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v1, Lcom/meridian/shell/S;

    invoke-direct {v1, p0, p2, p1}, Lcom/meridian/shell/S;-><init>(Lcom/meridian/shell/MainActivity$Deck;Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public meshVoiceList()Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity;->i:Ljava/lang/String;

    if-nez v0, :cond_0

    const-string v0, "[]"

    goto :goto_0

    :cond_0
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity;->i:Ljava/lang/String;

    :goto_0
    return-object v0
.end method

.method public networkName()Ljava/lang/String;
    .locals 10
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    const-string v0, ""

    const-string v1, "wifi"

    const-string v2, "vpn"

    const-string v3, "ethernet"

    const-string v4, "cell"

    :try_start_0
    new-instance v5, Lorg/json/JSONObject;

    invoke-direct {v5}, Lorg/json/JSONObject;-><init>()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_2

    :try_start_1
    iget-object v6, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v7, "connectivity"

    invoke-virtual {v6, v7}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Landroid/net/ConnectivityManager;

    if-eqz v6, :cond_5

    invoke-virtual {v6}, Landroid/net/ConnectivityManager;->getActiveNetwork()Landroid/net/Network;

    move-result-object v7

    if-nez v7, :cond_0

    const/4 v6, 0x0

    goto :goto_0

    :cond_0
    invoke-virtual {v6, v7}, Landroid/net/ConnectivityManager;->getNetworkCapabilities(Landroid/net/Network;)Landroid/net/NetworkCapabilities;

    move-result-object v6

    :goto_0
    if-eqz v6, :cond_5

    const/4 v7, 0x1

    invoke-virtual {v6, v7}, Landroid/net/NetworkCapabilities;->hasTransport(I)Z

    move-result v7

    if-nez v7, :cond_4

    const/4 v7, 0x5

    invoke-virtual {v6, v7}, Landroid/net/NetworkCapabilities;->hasTransport(I)Z

    move-result v7

    if-eqz v7, :cond_1

    goto :goto_1

    :cond_1
    const/4 v7, 0x0

    invoke-virtual {v6, v7}, Landroid/net/NetworkCapabilities;->hasTransport(I)Z

    move-result v7

    if-eqz v7, :cond_2

    move-object v6, v4

    goto :goto_2

    :cond_2
    const/4 v7, 0x3

    invoke-virtual {v6, v7}, Landroid/net/NetworkCapabilities;->hasTransport(I)Z

    move-result v7

    if-eqz v7, :cond_3

    move-object v6, v3

    goto :goto_2

    :cond_3
    const/4 v7, 0x4

    invoke-virtual {v6, v7}, Landroid/net/NetworkCapabilities;->hasTransport(I)Z

    move-result v6
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0

    if-eqz v6, :cond_5

    move-object v6, v2

    goto :goto_2

    :cond_4
    :goto_1
    move-object v6, v1

    goto :goto_2

    :catch_0
    :cond_5
    move-object v6, v0

    :goto_2
    :try_start_2
    iget-object v7, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v8, "phone"

    invoke-virtual {v7, v8}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Landroid/telephony/TelephonyManager;

    if-eqz v7, :cond_8

    invoke-virtual {v7}, Landroid/telephony/TelephonyManager;->getNetworkOperatorName()Ljava/lang/String;

    move-result-object v8

    if-eqz v8, :cond_6

    invoke-virtual {v8}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v9}, Ljava/lang/String;->length()I

    move-result v9

    if-nez v9, :cond_7

    :cond_6
    invoke-virtual {v7}, Landroid/telephony/TelephonyManager;->getSimOperatorName()Ljava/lang/String;

    move-result-object v8

    :cond_7
    if-eqz v8, :cond_8

    invoke-virtual {v8}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0
    :try_end_2
    .catch Ljava/lang/SecurityException; {:try_start_2 .. :try_end_2} :catch_1
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_1

    :catch_1
    :cond_8
    :try_start_3
    invoke-virtual {v1, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v7
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_2

    const-string v8, "name"

    const-string v9, "kind"

    if-eqz v7, :cond_9

    :try_start_4
    invoke-virtual {v5, v9, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v0, "Wi-Fi"

    invoke-virtual {v5, v8, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    goto :goto_4

    :cond_9
    invoke-virtual {v4, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_b

    invoke-virtual {v5, v9, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v1

    if-lez v1, :cond_a

    goto :goto_3

    :cond_a
    const-string v0, "Mobile"

    :goto_3
    invoke-virtual {v5, v8, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    goto :goto_4

    :cond_b
    invoke-virtual {v3, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_c

    invoke-virtual {v5, v9, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v0, "Ethernet"

    invoke-virtual {v5, v8, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    goto :goto_4

    :cond_c
    invoke-virtual {v2, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_d

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v1

    if-lez v1, :cond_d

    invoke-virtual {v5, v9, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v5, v8, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    goto :goto_4

    :cond_d
    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v1

    if-lez v1, :cond_f

    invoke-virtual {v6}, Ljava/lang/String;->length()I

    move-result v1

    if-lez v1, :cond_e

    move-object v4, v6

    :cond_e
    invoke-virtual {v5, v9, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v5, v8, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    goto :goto_4

    :cond_f
    invoke-virtual {v5, v9, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v0, "\u2014"

    invoke-virtual {v5, v8, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    :goto_4
    invoke-virtual {v5}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_2

    return-object v0

    :catch_2
    const-string v0, "{\"kind\":\"\",\"name\":\"\u2014\"}"

    return-object v0
.end method

.method public open(Ljava/lang/String;)V
    .locals 114
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    invoke-static/range {p1 .. p1}, Lcom/meridian/port/NavGuard;->allowOpenOrPackage(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_open_ok

    return-void

    :cond_open_ok

    move-object/from16 v0, p0

    iget-object v1, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    move-object/from16 v2, p1

    invoke-static {v1, v2}, Lcom/meridian/port/NavGuard;->launchPackage(Landroid/content/Context;Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_open_body

    return-void

    :cond_open_body

    move-object/from16 v0, p0

    if-nez p1, :cond_0

    return-void

    :cond_0
    invoke-virtual/range {p1 .. p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v1

    iget-object v2, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v3, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v2}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v2, "mailto:kalyx.solutions@proton.me"

    invoke-virtual {v1, v2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_3

    goto/16 :goto_1

    :cond_3
    const-string v2, "https://"

    invoke-virtual {v1, v2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_4

    goto/16 :goto_2

    :cond_4
    :try_start_0
    invoke-static {v1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2

    invoke-virtual {v2}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v2
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    if-nez v2, :cond_5

    goto/16 :goto_2

    :cond_5
    invoke-virtual {v2}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v2

    const-string v110, "w3.org"

    const-string v111, "wiktionary.org"

    const-string v3, "github.com"

    const-string v4, "wikipedia.org"

    const-string v5, "discord.com"

    const-string v6, "f-droid.org"

    const-string v7, "wiki.termux.com"

    const-string v8, "gitlab.com"

    const-string v9, "codeberg.org"

    const-string v10, "developer.android.com"

    const-string v11, "source.android.com"

    const-string v12, "kernel.org"

    const-string v13, "man7.org"

    const-string v14, "python.org"

    const-string v15, "nodejs.org"

    const-string v16, "npmjs.com"

    const-string v17, "pypi.org"

    const-string v18, "stackoverflow.com"

    const-string v19, "reddit.com"

    const-string v20, "news.ycombinator.com"

    const-string v21, "khronos.org"

    const-string v22, "gnu.org"

    const-string v23, "play.google.com"

    const-string v24, "termux.dev"

    const-string v25, "rust-lang.org"

    const-string v26, "crates.io"

    const-string v27, "go.dev"

    const-string v28, "mozilla.org"

    const-string v29, "archlinux.org"

    const-string v30, "debian.org"

    const-string v31, "cmake.org"

    const-string v32, "ffmpeg.org"

    const-string v33, "sqlite.org"

    const-string v34, "huggingface.co"

    const-string v35, "explainshell.com"

    const-string v36, "tldr.inbrowser.app"

    const-string v37, "console.groq.com"

    const-string v38, "groq.com"

    const-string v39, "aistudio.google.com"

    const-string v40, "ai.google.dev"

    const-string v41, "openrouter.ai"

    const-string v42, "platform.openai.com"

    const-string v43, "console.anthropic.com"

    const-string v44, "mistral.ai"

    const-string v45, "cerebras.ai"

    const-string v46, "nvidia.com"

    const-string v47, "accrescent.app"

    const-string v48, "acm.org"

    const-string v49, "alpinelinux.org"

    const-string v50, "appgallery.huawei.com"

    const-string v51, "archive.org"

    const-string v52, "arxiv.org"

    const-string v53, "brave.com"

    const-string v54, "chromium.org"

    const-string v55, "coursera.org"

    const-string v56, "cs.android.com"

    const-string v57, "cs50.harvard.edu"

    const-string v58, "duckduckgo.com"

    const-string v59, "edx.org"

    const-string v60, "en.aptoide.com"

    const-string v61, "en.uptodown.com"

    const-string v62, "fedoraproject.org"

    const-string v63, "freecodecamp.org"

    const-string v64, "fsf.org"

    const-string v65, "galaxystore.samsung.com"

    const-string v66, "gimp.org"

    const-string v67, "git-scm.com"

    const-string v68, "google.com"

    const-string v69, "grapheneos.org"

    const-string v70, "gutenberg.org"

    const-string v71, "home.unicode.org"

    const-string v72, "ieee.org"

    const-string v73, "ietf.org"

    const-string v74, "iso.org"

    const-string v75, "joinmastodon.org"

    const-string v76, "khanacademy.org"

    const-string v77, "kotlinlang.org"

    const-string v78, "libreoffice.org"

    const-string v79, "lineageos.org"

    const-string v80, "linuxfoundation.org"

    const-string v81, "llvm.org"

    const-string v82, "lobste.rs"

    const-string v83, "mail.google.com"

    const-string v84, "microsoft.com"

    const-string v85, "mongodb.com"

    const-string v86, "mysql.com"

    const-string v87, "ocw.mit.edu"

    const-string v88, "ollama.com"

    const-string v89, "online.stanford.edu"

    const-string v90, "onlyoffice.com"

    const-string v91, "open.edu"

    const-string v92, "opensource.org"

    const-string v93, "openstreetmap.org"

    const-string v94, "oracle.com"

    const-string v95, "postgresql.org"

    const-string v96, "proton.me"

    const-string v97, "pytorch.org"

    const-string v98, "qwen.ai"

    const-string v99, "redis.io"

    const-string v100, "riscv.org"

    const-string v101, "scholar.google.com"

    const-string v102, "semanticscholar.org"

    const-string v103, "shizuku.rikka.app"

    const-string v104, "signal.org"

    const-string v105, "telegram.org"

    const-string v106, "tldr.sh"

    const-string v107, "torproject.org"

    const-string v108, "ubuntu.com"

    const-string v109, "videolan.org"

    const-string v112, "x.com"

    const-string v113, "xda-developers.com"

    filled-new-array/range {v3 .. v113}, [Ljava/lang/String;

    move-result-object v3

    const/4 v4, 0x0

    :goto_0
    const/16 v5, 0x6f

    if-ge v4, v5, :cond_8

    aget-object v5, v3, v4

    invoke-virtual {v2, v5}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-nez v6, :cond_7

    new-instance v6, Ljava/lang/StringBuilder;

    const-string v7, "."

    invoke-direct {v6, v7}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v6, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v6}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v2, v5}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v5

    if-eqz v5, :cond_6

    goto :goto_1

    :cond_6
    add-int/lit8 v4, v4, 0x1

    goto :goto_0

    :cond_7
    :goto_1
    iget-object v2, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v3, Lcom/meridian/shell/K;

    invoke-direct {v3, v0, v1}, Lcom/meridian/shell/K;-><init>(Lcom/meridian/shell/MainActivity$Deck;Ljava/lang/String;)V

    invoke-virtual {v2, v3}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    :catch_0
    :cond_8
    :goto_2
    return-void
.end method

.method public openApp(Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    if-nez p1, :cond_0

    return-void

    :cond_0
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v1, Lcom/meridian/shell/E;

    invoke-direct {v1, p0, p1}, Lcom/meridian/shell/E;-><init>(Lcom/meridian/shell/MainActivity$Deck;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public openDeviceSettings(Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    const-string v0, "developer"

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-eqz p1, :cond_0

    const-string p1, "android.settings.APPLICATION_DEVELOPMENT_SETTINGS"

    goto :goto_0

    :cond_0
    const-string p1, "android.settings.SETTINGS"

    :goto_0
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v1, Lcom/meridian/shell/J;

    invoke-direct {v1, p0, p1}, Lcom/meridian/shell/J;-><init>(Lcom/meridian/shell/MainActivity$Deck;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public openInTermux(Ljava/lang/String;)Ljava/lang/String;
    .locals 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->K()Z

    move-result v0

    if-nez v0, :cond_0

    const-string p1, "missing"

    return-object p1

    :cond_0
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0, p1}, Lcom/meridian/shell/MainActivity;->g(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_1

    const-string p1, "refused"

    return-object p1

    :cond_1
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v1, ""

    if-nez p1, :cond_2

    move-object p1, v1

    :cond_2
    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "mkdir -p \"$HOME/.meridian\"\nprintf -- %s "

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-static {p1}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p1, " > \"$HOME/.meridian/open.sh\"\nbash \"$HOME/.meridian/open.sh\"; echo; echo \'[Parallel] Command finished. Press Enter to close.\'; read -r _"

    invoke-virtual {v2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->s()Z

    move-result v2

    const/4 v3, 0x0

    if-nez v2, :cond_3

    invoke-virtual {v0, v3}, Lcom/meridian/shell/MainActivity;->n(Z)Z

    const-string p1, "permission"

    invoke-static {p1, v1}, Lcom/meridian/shell/MainActivity;->w(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_0

    :cond_3
    invoke-static {p1, v3}, Lcom/meridian/shell/MainActivity;->L(Ljava/lang/String;Z)Landroid/content/Intent;

    move-result-object p1

    invoke-virtual {v0, p1}, Lcom/meridian/shell/MainActivity;->F(Landroid/content/Intent;)Z

    move-result v3

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->M()V

    :goto_0
    if-eqz v3, :cond_4

    const-string p1, "ok"

    goto :goto_1

    :cond_4
    const-string p1, "asleep"

    :goto_1
    return-object p1
.end method

.method public openTermux()V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->M()V

    return-void
.end method

.method public probe()Ljava/lang/String;
    .locals 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    :try_start_0
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    iget-object v1, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v1}, Lcom/meridian/shell/MainActivity;->c(Lcom/meridian/shell/MainActivity;)[J

    move-result-object v1

    const-string v2, "cores"

    iget-object v3, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v3}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const/4 v3, 0x0

    invoke-virtual {v0, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v2, "memTotal"

    aget-wide v3, v1, v3

    invoke-virtual {v0, v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v2, "memFree"

    const/4 v3, 0x1

    aget-wide v3, v1, v3

    invoke-virtual {v0, v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v1, "zones"

    iget-object v2, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->j(Lcom/meridian/shell/MainActivity;)Lorg/json/JSONArray;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v0}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-object v0

    :catch_0
    const-string v0, "{\"error\":\"probe\"}"

    return-object v0
.end method

.method public readFile(Ljava/lang/String;)Ljava/lang/String;
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0, p1}, Lcom/meridian/shell/MainActivity;->h(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    if-nez p1, :cond_0

    const-string p1, "That path is outside the Termux home, so nothing was done\nexit 1"

    return-object p1

    :cond_0
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "f="

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p1, "; if [ ! -f \"$f\" ]; then echo \'Not a file\'; exit 1; fi; if [ \"$(head -c 4000 \"$f\" | tr -d \'\\000\' | wc -c)\" -ne \"$(head -c 4000 \"$f\" | wc -c)\" ]; then echo \"[binary file, $(wc -c < \"$f\") bytes. Meridian only edits text.]\"; exit 2; fi; s=$(wc -c < \"$f\"); if [ \"$s\" -gt 200000 ]; then head -c 200000 \"$f\"; printf \'\\n[Parallel showed the first 200 KB of %s bytes. Saving is disabled for files this large.]\\n\' \"$s\"; exit 3; fi; cat \"$f\""

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/meridian/shell/MainActivity$Deck;->run(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    return-object p1
.end method

.method public removePath(Ljava/lang/String;)Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0, p1}, Lcom/meridian/shell/MainActivity;->h(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    if-eqz p1, :cond_1

    const-string v0, "\"$HOME\""

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_0

    goto :goto_0

    :cond_0
    const-string v0, "rm -rf -- "

    invoke-virtual {v0, p1}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/meridian/shell/MainActivity$Deck;->run(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    return-object p1

    :cond_1
    :goto_0
    const-string p1, "That path is outside the Termux home, so nothing was done\nexit 1"

    return-object p1
.end method

.method public renamePath(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0, p1}, Lcom/meridian/shell/MainActivity;->h(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0, p2}, Lcom/meridian/shell/MainActivity;->h(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    if-eqz p1, :cond_1

    if-eqz p2, :cond_1

    const-string v0, "\"$HOME\""

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_0

    goto :goto_0

    :cond_0
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "mv -n -- "

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p1, " "

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/meridian/shell/MainActivity$Deck;->run(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    return-object p1

    :cond_1
    :goto_0
    const-string p1, "That path is outside the Termux home, so nothing was done\nexit 1"

    return-object p1
.end method

.method public requestBiometricSignature(Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v1, Lcom/meridian/shell/B;

    invoke-direct {v1, p0, p1}, Lcom/meridian/shell/B;-><init>(Lcom/meridian/shell/MainActivity$Deck;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public savePdf(Ljava/lang/String;)Ljava/lang/String;
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    :try_start_0
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0, p1}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    const-string v1, "file"

    const-string v2, "report.pdf"

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    const-string v1, "[^A-Za-z0-9._-]"

    const-string v2, "_"

    invoke-virtual {v0, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    iget-object v1, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iput-object p1, v1, Lcom/meridian/shell/MainActivity;->d:Ljava/lang/String;

    new-instance p1, Lcom/meridian/shell/M;

    invoke-direct {p1, p0, v0}, Lcom/meridian/shell/M;-><init>(Lcom/meridian/shell/MainActivity$Deck;Ljava/lang/String;)V

    invoke-virtual {v1, p1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    const-string p1, "asked"

    return-object p1

    :catch_0
    const-string p1, "fail"

    return-object p1
.end method

.method public savePlatforms(Ljava/lang/String;)Ljava/lang/String;
    .locals 17
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    move-object/from16 v1, p0

    iget-object v2, v1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v3, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v2}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    if-nez p1, :cond_0

    const-string v0, "Nothing to store."

    goto/16 :goto_6

    :cond_0
    invoke-virtual/range {p1 .. p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/String;->length()I

    move-result v4

    const-string v5, "That key file is not valid."

    if-eqz v4, :cond_4

    invoke-virtual {v3}, Ljava/lang/String;->length()I

    move-result v4

    const/16 v6, 0x7d00

    if-gt v4, v6, :cond_4

    const/4 v4, 0x0

    invoke-virtual {v3, v4}, Ljava/lang/String;->charAt(I)C

    move-result v6

    const/16 v7, 0x7b

    if-eq v6, v7, :cond_1

    goto :goto_2

    :cond_1
    :try_start_0
    new-instance v6, Lorg/json/JSONObject;

    invoke-direct {v6, v3}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    const-string v7, "items"

    invoke-virtual {v6, v7}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v7

    if-nez v7, :cond_2

    move v8, v4

    goto :goto_0

    :cond_2
    invoke-virtual {v7}, Lorg/json/JSONArray;->length()I

    move-result v8

    :goto_0
    const/16 v9, 0x20

    if-le v8, v9, :cond_3

    const-string v0, "This plan keeps 32 API platforms."
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    goto/16 :goto_6

    :cond_3
    const-string v8, "That field is too long."

    const-string v9, "The address must start with https://"

    const-string v10, "https://"

    const-string v12, "base"

    const-string v13, "key"

    const-string v14, ""

    if-eqz v7, :cond_9

    :goto_1
    :try_start_1
    invoke-virtual {v7}, Lorg/json/JSONArray;->length()I

    move-result v15

    if-ge v4, v15, :cond_9

    invoke-virtual {v7, v4}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v15

    if-nez v15, :cond_5

    :cond_4
    :goto_2
    move-object v0, v5

    goto/16 :goto_6

    :cond_5
    invoke-virtual {v15, v12, v14}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v15, v13, v14}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v16

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v11

    const/16 v1, 0xc8

    if-gt v11, v1, :cond_8

    invoke-virtual/range {v16 .. v16}, Ljava/lang/String;->length()I

    move-result v1

    const/16 v11, 0x200

    if-gt v1, v11, :cond_8

    const-string v1, "model"

    invoke-virtual {v15, v1, v14}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v1

    const/16 v11, 0x78

    if-le v1, v11, :cond_6

    goto :goto_4

    :cond_6
    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v1

    if-lez v1, :cond_7

    invoke-virtual {v0, v10}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_7

    :goto_3
    move-object v0, v9

    goto/16 :goto_6

    :cond_7
    const/4 v0, 0x1

    add-int/2addr v4, v0

    move-object/from16 v1, p0

    goto :goto_1

    :cond_8
    :goto_4
    move-object v0, v8

    goto/16 :goto_6

    :cond_9
    const-string v0, "active"

    invoke-virtual {v6, v0}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v0

    if-eqz v0, :cond_b

    invoke-virtual {v0, v12, v14}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v13, v14}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v4

    if-lez v4, :cond_a

    invoke-virtual {v1, v10}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_a

    goto :goto_3

    :cond_a
    invoke-virtual {v0, v13, v14}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v0

    const/16 v1, 0x200

    if-le v0, v1, :cond_b

    goto :goto_4

    :cond_b
    sget-object v0, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v3, v0}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v0

    const/16 v1, 0xc

    new-array v1, v1, [B

    new-instance v3, Ljava/security/SecureRandom;

    invoke-direct {v3}, Ljava/security/SecureRandom;-><init>()V

    invoke-virtual {v3, v1}, Ljava/security/SecureRandom;->nextBytes([B)V

    const-string v3, "AES/GCM/NoPadding"

    invoke-static {v3}, Ljavax/crypto/Cipher;->getInstance(Ljava/lang/String;)Ljavax/crypto/Cipher;

    move-result-object v3

    invoke-static {}, Lcom/meridian/shell/MainActivity;->A()Ljavax/crypto/SecretKey;

    move-result-object v4

    new-instance v5, Ljavax/crypto/spec/GCMParameterSpec;

    const/16 v6, 0x80

    invoke-direct {v5, v6, v1}, Ljavax/crypto/spec/GCMParameterSpec;-><init>(I[B)V

    const/4 v6, 0x1

    invoke-virtual {v3, v6, v4, v5}, Ljavax/crypto/Cipher;->init(ILjava/security/Key;Ljava/security/spec/AlgorithmParameterSpec;)V

    invoke-virtual {v3, v0}, Ljavax/crypto/Cipher;->doFinal([B)[B

    move-result-object v0

    new-instance v3, Ljava/io/File;

    invoke-virtual {v2}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object v2

    const-string v4, "api-platforms.bin"

    invoke-direct {v3, v2, v4}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0

    const/4 v2, 0x0

    :try_start_2
    new-instance v4, Ljava/io/FileOutputStream;

    invoke-direct {v4, v3}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    :try_start_3
    invoke-virtual {v4, v1}, Ljava/io/FileOutputStream;->write([B)V

    invoke-virtual {v4, v0}, Ljava/io/FileOutputStream;->write([B)V

    invoke-virtual {v4}, Ljava/io/OutputStream;->flush()V
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    :try_start_4
    invoke-virtual {v4}, Ljava/io/FileOutputStream;->close()V

    const-string v0, "ok"

    goto :goto_6

    :catchall_0
    move-exception v0

    move-object v2, v4

    goto :goto_5

    :catchall_1
    move-exception v0

    :goto_5
    if-eqz v2, :cond_c

    invoke-virtual {v2}, Ljava/io/FileOutputStream;->close()V

    :cond_c
    throw v0
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_0

    :catch_0
    const-string v0, "The key could not be stored."

    :goto_6
    return-object v0
.end method

.method public showKeyboard()V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v1, Lcom/meridian/shell/O;

    invoke-direct {v1, p0}, Lcom/meridian/shell/O;-><init>(Lcom/meridian/shell/MainActivity$Deck;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public signalBars()Ljava/lang/String;
    .locals 17
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    move-object/from16 v0, p0

    const-string v1, "level"

    const-string v2, "kind"

    new-instance v3, Lorg/json/JSONObject;

    invoke-direct {v3}, Lorg/json/JSONObject;-><init>()V

    const-string v4, "none"

    const/4 v5, 0x0

    :try_start_0
    iget-object v6, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v7, "connectivity"

    invoke-virtual {v6, v7}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Landroid/net/ConnectivityManager;

    const/4 v7, 0x0

    if-nez v6, :cond_0

    move-object v8, v7

    goto :goto_0

    :cond_0
    invoke-virtual {v6}, Landroid/net/ConnectivityManager;->getActiveNetwork()Landroid/net/Network;

    move-result-object v8

    :goto_0
    if-eqz v6, :cond_2

    if-nez v8, :cond_1

    goto :goto_1

    :cond_1
    invoke-virtual {v6, v8}, Landroid/net/ConnectivityManager;->getNetworkCapabilities(Landroid/net/Network;)Landroid/net/NetworkCapabilities;

    move-result-object v7
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_2

    :cond_2
    :goto_1
    const/16 v6, -0x5a

    const/16 v9, -0x50

    const/16 v10, -0x43

    const/16 v11, -0x37

    const/4 v12, 0x3

    const/4 v13, 0x1

    const/4 v14, 0x4

    const-string v15, "cell"

    const-string v8, "wifi"

    if-eqz v7, :cond_c

    :try_start_1
    invoke-virtual {v7, v13}, Landroid/net/NetworkCapabilities;->hasTransport(I)Z

    move-result v16

    if-eqz v16, :cond_3

    move-object/from16 v16, v8

    goto :goto_2

    :cond_3
    invoke-virtual {v7, v5}, Landroid/net/NetworkCapabilities;->hasTransport(I)Z

    move-result v16

    if-eqz v16, :cond_4

    move-object/from16 v16, v15

    goto :goto_2

    :cond_4
    invoke-virtual {v7, v12}, Landroid/net/NetworkCapabilities;->hasTransport(I)Z

    move-result v16

    if-eqz v16, :cond_5

    const-string v16, "ethernet"

    goto :goto_2

    :cond_5
    invoke-virtual {v7, v14}, Landroid/net/NetworkCapabilities;->hasTransport(I)Z

    move-result v16

    if-eqz v16, :cond_6

    const-string v16, "vpn"

    goto :goto_2

    :cond_6
    move-object/from16 v16, v4

    :goto_2
    sget v12, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v13, 0x1d

    if-lt v12, v13, :cond_b

    invoke-static {v7}, Lcom/meridian/shell/h;->b(Landroid/net/NetworkCapabilities;)I

    move-result v7

    const/high16 v12, -0x80000000

    if-eq v7, v12, :cond_b

    if-ltz v7, :cond_7

    if-gt v7, v14, :cond_7

    :goto_3
    move-object/from16 v12, v16

    goto :goto_4

    :cond_7
    sget-object v12, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    if-lt v7, v11, :cond_8

    move v7, v14

    goto :goto_3

    :cond_8
    if-lt v7, v10, :cond_9

    const/4 v7, 0x3

    goto :goto_3

    :cond_9
    if-lt v7, v9, :cond_a

    const/4 v7, 0x2

    goto :goto_3

    :cond_a
    if-lt v7, v6, :cond_b

    const/4 v7, 0x1

    goto :goto_3

    :cond_b
    move v7, v5

    goto :goto_3

    :cond_c
    move-object v12, v4

    move v7, v5

    :goto_4
    invoke-virtual {v8, v12}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v13

    if-eqz v13, :cond_14

    if-nez v7, :cond_14

    iget-object v7, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v13, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v7}, Ljava/lang/Object;->getClass()Ljava/lang/Class;
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_2

    :try_start_2
    invoke-virtual {v7}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object v7

    invoke-virtual {v7, v8}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Landroid/net/wifi/WifiManager;

    if-eqz v7, :cond_13

    invoke-virtual {v7}, Landroid/net/wifi/WifiManager;->getConnectionInfo()Landroid/net/wifi/WifiInfo;

    move-result-object v8

    if-nez v8, :cond_d

    goto :goto_6

    :cond_d
    invoke-virtual {v7}, Landroid/net/wifi/WifiManager;->getConnectionInfo()Landroid/net/wifi/WifiInfo;

    move-result-object v7

    invoke-virtual {v7}, Landroid/net/wifi/WifiInfo;->getRssi()I

    move-result v7
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0

    const/16 v8, -0x7e

    if-lt v7, v8, :cond_13

    if-ltz v7, :cond_e

    goto :goto_6

    :cond_e
    if-lt v7, v11, :cond_f

    move v8, v14

    goto :goto_5

    :cond_f
    if-lt v7, v10, :cond_10

    const/4 v8, 0x3

    goto :goto_5

    :cond_10
    if-lt v7, v9, :cond_11

    const/4 v8, 0x2

    goto :goto_5

    :cond_11
    if-lt v7, v6, :cond_12

    const/4 v8, 0x1

    goto :goto_5

    :cond_12
    move v8, v5

    :goto_5
    move v7, v8

    goto :goto_7

    :catch_0
    :cond_13
    :goto_6
    move v7, v5

    :cond_14
    :goto_7
    :try_start_3
    invoke-virtual {v15, v12}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-eqz v6, :cond_18

    if-nez v7, :cond_18

    iget-object v6, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v7, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v6}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    sget v7, Landroid/os/Build$VERSION;->SDK_INT:I
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_2

    const/16 v8, 0x1c

    if-ge v7, v8, :cond_15

    :catch_1
    :goto_8
    move v7, v5

    goto :goto_9

    :cond_15
    :try_start_4
    const-string v7, "phone"

    invoke-virtual {v6, v7}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Landroid/telephony/TelephonyManager;

    if-nez v6, :cond_16

    goto :goto_8

    :cond_16
    invoke-static {v6}, Lcom/meridian/shell/i;->g(Landroid/telephony/TelephonyManager;)Landroid/telephony/SignalStrength;

    move-result-object v6

    if-nez v6, :cond_17

    goto :goto_8

    :cond_17
    invoke-virtual {v6}, Landroid/telephony/SignalStrength;->getLevel()I

    move-result v6

    invoke-static {v14, v6}, Ljava/lang/Math;->min(II)I

    move-result v6

    invoke-static {v5, v6}, Ljava/lang/Math;->max(II)I

    move-result v6
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_1

    move v7, v6

    :cond_18
    :goto_9
    :try_start_5
    invoke-virtual {v3, v2, v12}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v3, v1, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_5} :catch_2

    goto :goto_a

    :catch_2
    :try_start_6
    invoke-virtual {v3, v2, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v3, v1, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;
    :try_end_6
    .catch Ljava/lang/Exception; {:try_start_6 .. :try_end_6} :catch_3

    :catch_3
    :goto_a
    invoke-virtual {v3}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v1

    return-object v1
.end method

.method public startJob(Ljava/lang/String;)Ljava/lang/String;
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0, p1}, Lcom/meridian/shell/MainActivity;->g(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_0

    return-object v0

    :cond_0
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->K()Z

    move-result v0

    const/4 v1, 0x1

    if-nez v0, :cond_1

    sget-object v0, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    monitor-enter v0

    :try_start_0
    const-string p1, "Termux is not installed"

    sput-object p1, Lcom/meridian/shell/MainActivity;->v:Ljava/lang/String;

    sput v1, Lcom/meridian/shell/MainActivity;->x:I

    sput-boolean v1, Lcom/meridian/shell/MainActivity;->y:Z

    monitor-exit v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    const-string p1, "missing"

    return-object p1

    :catchall_0
    move-exception p1

    :try_start_1
    monitor-exit v0
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    throw p1

    :cond_1
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->t()Z

    move-result v0

    if-nez v0, :cond_2

    const-string p1, "setup"

    return-object p1

    :cond_2
    sget-boolean v0, Lcom/meridian/shell/MainActivity;->z:Z

    if-eqz v0, :cond_3

    const-string p1, "busy"

    return-object p1

    :cond_3
    sput-boolean v1, Lcom/meridian/shell/MainActivity;->z:Z

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0, p1}, Lcom/meridian/shell/MainActivity;->b(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)V

    const-string p1, "ok"

    return-object p1
.end method

.method public startMeshListen()V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v1, Lcom/meridian/shell/Q;

    invoke-direct {v1, p0}, Lcom/meridian/shell/Q;-><init>(Lcom/meridian/shell/MainActivity$Deck;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public status()Ljava/lang/String;
    .locals 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    :try_start_0
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    new-instance v1, Landroid/util/DisplayMetrics;

    invoke-direct {v1}, Landroid/util/DisplayMetrics;-><init>()V

    iget-object v2, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v2}, Landroid/app/Activity;->getWindowManager()Landroid/view/WindowManager;

    move-result-object v2

    invoke-interface {v2}, Landroid/view/WindowManager;->getDefaultDisplay()Landroid/view/Display;

    move-result-object v2

    invoke-virtual {v2, v1}, Landroid/view/Display;->getRealMetrics(Landroid/util/DisplayMetrics;)V

    const-string v2, "width"

    iget v3, v1, Landroid/util/DisplayMetrics;->widthPixels:I

    iget v4, v1, Landroid/util/DisplayMetrics;->heightPixels:I

    invoke-static {v3, v4}, Ljava/lang/Math;->min(II)I

    move-result v3

    invoke-virtual {v0, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v2, "dpi"

    iget v1, v1, Landroid/util/DisplayMetrics;->densityDpi:I

    invoke-virtual {v0, v2, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v1, "api"

    iget-object v2, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v3, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v2}, Ljava/lang/Object;->getClass()Ljava/lang/Class;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_1

    const/4 v3, 0x0

    :try_start_1
    invoke-virtual {v2}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v2

    const-string v4, "com.termux.api"

    invoke-virtual {v2, v4, v3}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0

    const/4 v3, 0x1

    :catch_0
    :try_start_2
    invoke-virtual {v0, v1, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    invoke-virtual {v0}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_1

    return-object v0

    :catch_1
    const-string v0, "{}"

    return-object v0
.end method

.method public stopMeshListen()V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v1, Lcom/meridian/shell/y;

    invoke-direct {v1, p0}, Lcom/meridian/shell/y;-><init>(Lcom/meridian/shell/MainActivity$Deck;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public termuxBattery()V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v1, Lcom/meridian/shell/I;

    invoke-direct {v1, p0}, Lcom/meridian/shell/I;-><init>(Lcom/meridian/shell/MainActivity$Deck;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public termuxCheck()Ljava/lang/String;
    .locals 9
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    const/4 v0, 0x1

    iget-object v1, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v2, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v1}, Lcom/meridian/shell/MainActivity;->K()Z

    move-result v2

    const-string v3, ""

    if-nez v2, :cond_0

    const-string v0, "missing"

    invoke-virtual {v1, v0, v3}, Lcom/meridian/shell/MainActivity;->H(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_1

    :cond_0
    invoke-virtual {v1}, Lcom/meridian/shell/MainActivity;->t()Z

    move-result v2

    if-nez v2, :cond_1

    const-string v0, "setup"

    invoke-virtual {v1, v0, v3}, Lcom/meridian/shell/MainActivity;->H(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_1

    :cond_1
    invoke-virtual {v1}, Lcom/meridian/shell/MainActivity;->s()Z

    move-result v2

    if-nez v2, :cond_2

    const-string v0, "permission"

    invoke-virtual {v1, v0, v3}, Lcom/meridian/shell/MainActivity;->H(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_1

    :cond_2
    sget v2, Lcom/meridian/shell/MainActivity;->F:I

    add-int/2addr v2, v0

    sput v2, Lcom/meridian/shell/MainActivity;->F:I

    const-string v4, "checking"

    sput-object v4, Lcom/meridian/shell/MainActivity;->D:Ljava/lang/String;

    const-string v5, "echo meridian-link-ok"

    invoke-static {v5, v0}, Lcom/meridian/shell/MainActivity;->L(Ljava/lang/String;Z)Landroid/content/Intent;

    move-result-object v5

    new-instance v6, Landroid/content/Intent;

    const-class v7, Lcom/meridian/shell/TermuxResult;

    invoke-direct {v6, v1, v7}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const-string v7, "com.meridian.deck.TERMUX_PING"

    invoke-virtual {v6, v7}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    const-string v7, "ping"

    invoke-virtual {v6, v7, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    sget v7, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v8, 0x1f

    if-lt v7, v8, :cond_3

    const/high16 v7, 0xa000000

    goto :goto_0

    :cond_3
    const/high16 v7, 0x8000000

    :goto_0
    const/16 v8, 0x3de

    invoke-static {v1, v8, v6, v7}, Landroid/app/PendingIntent;->getBroadcast(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v6

    const-string v7, "com.termux.RUN_COMMAND_PENDING_INTENT"

    invoke-virtual {v5, v7, v6}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;

    invoke-virtual {v1, v5}, Lcom/meridian/shell/MainActivity;->F(Landroid/content/Intent;)Z

    move-result v5

    if-nez v5, :cond_4

    const-string v0, "asleep"

    invoke-virtual {v1, v0, v3}, Lcom/meridian/shell/MainActivity;->H(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_1

    :cond_4
    iget-object v3, v1, Lcom/meridian/shell/MainActivity;->j:Landroid/os/Handler;

    new-instance v5, Lcom/meridian/shell/n;

    invoke-direct {v5, v1, v2, v0}, Lcom/meridian/shell/n;-><init>(Lcom/meridian/shell/MainActivity;II)V

    const-wide/16 v0, 0x1f40

    invoke-virtual {v3, v5, v0, v1}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    move-object v0, v4

    :goto_1
    return-object v0
.end method

.method public termuxLinked()Ljava/lang/String;
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v1, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->t()Z

    move-result v0

    if-eqz v0, :cond_0

    const-string v0, "1"

    goto :goto_0

    :cond_0
    const-string v0, "0"

    :goto_0
    return-object v0
.end method

.method public version()Ljava/lang/String;
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    :try_start_0
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v0}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    iget-object v1, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v1}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object v1

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;

    move-result-object v0

    iget-object v0, v0, Landroid/content/pm/PackageInfo;->versionName:Ljava/lang/String;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-object v0

    :catch_0
    const-string v0, ""

    return-object v0
.end method

.method public writeFile(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0, p1}, Lcom/meridian/shell/MainActivity;->h(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    if-nez p1, :cond_0

    const-string p1, "That path is outside the Termux home, so nothing was done\nexit 1"

    return-object p1

    :cond_0
    if-nez p2, :cond_1

    const-string p2, ""

    :cond_1
    sget-object v0, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {p2, v0}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object p2

    const/4 v0, 0x2

    invoke-static {p2, v0}, Landroid/util/Base64;->encodeToString([BI)Ljava/lang/String;

    move-result-object p2

    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "printf %s "

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    iget-object v1, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v1}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    invoke-static {p2}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    invoke-virtual {v0, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p2, " | base64 -d > "

    invoke-virtual {v0, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/meridian/shell/MainActivity$Deck;->run(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    return-object p1
.end method

.method public sysRead(Ljava/lang/String;)Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    # 2.5.1: CPU/memory/temperature reads without Core, same rules as Chat (source/shared-java/port Sys.read)
    invoke-static {p1}, Lcom/meridian/port/Sys;->read(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public batteryTemp()I
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    # 2.5.1: battery temperature in tenths of a degree, -1000 when unknown, like Chat (source/shared-java/port Sys.batteryTemp)
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0}, Lcom/meridian/port/Sys;->batteryTemp(Landroid/content/Context;)I

    move-result v0

    return v0
.end method

.method public copy(Ljava/lang/String;)V
    .locals 0
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    # 2.5.1: the page's Copy calls MeridianPhone.copy; same as clip
    invoke-virtual {p0, p1}, Lcom/meridian/shell/MainActivity$Deck;->clip(Ljava/lang/String;)V

    return-void
.end method

.method public netEvidence()Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    # Diagnose: the phone's own network evidence (build-java NetEvidence.poll). Never blocks: the first call starts one
    # measurement on a background thread and answers {"state":"running"}; a later call answers the result.
    :try_start_0
    iget-object v0, p0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0}, Lcom/meridian/shell/NetEvidence;->poll(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v0
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    return-object v0

    :catch_0
    const-string v0, ""

    return-object v0
.end method
