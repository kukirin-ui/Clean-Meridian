.class public final synthetic La/h;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/meridian/shell/llm/LlamaNative$PieceSink;


# instance fields
.field public final synthetic a:Lcom/meridian/shell/llm/b;

.field public final synthetic b:Lcom/meridian/shell/agent/AgentEvents;

.field public final synthetic c:[I

.field public final synthetic d:La/n;


# direct methods
.method public synthetic constructor <init>(Lcom/meridian/shell/llm/b;Lcom/meridian/shell/agent/AgentEvents;[ILa/n;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, La/h;->a:Lcom/meridian/shell/llm/b;

    iput-object p2, p0, La/h;->b:Lcom/meridian/shell/agent/AgentEvents;

    iput-object p3, p0, La/h;->c:[I

    iput-object p4, p0, La/h;->d:La/n;

    return-void
.end method


# virtual methods
.method public final onPiece([B)Z
    .locals 7

    iget-object v0, p0, La/h;->a:Lcom/meridian/shell/llm/b;

    iget-object v1, p0, La/h;->b:Lcom/meridian/shell/agent/AgentEvents;

    iget-object v2, p0, La/h;->c:[I

    iget-object v3, p0, La/h;->d:La/n;

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    invoke-interface {v1}, Lcom/meridian/shell/agent/AgentEvents;->cancelled()Z

    move-result v4

    const/4 v5, 0x0

    if-eqz v4, :cond_0

    goto :goto_0

    :cond_0
    aget v4, v2, v5

    const/4 v6, 0x1

    add-int/2addr v4, v6

    aput v4, v2, v5

    and-int/lit8 v2, v4, 0x1f

    if-nez v2, :cond_1

    invoke-virtual {v3}, La/n;->a()Ljava/lang/String;

    move-result-object v2

    if-eqz v2, :cond_1

    iput-object v2, v0, Lcom/meridian/shell/llm/b;->c:Ljava/lang/String;

    goto :goto_0

    :cond_1
    new-instance v0, Ljava/lang/String;

    sget-object v2, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v0, p1, v2}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    invoke-interface {v1, v0}, Lcom/meridian/shell/agent/AgentEvents;->token(Ljava/lang/String;)V

    move v5, v6

    :goto_0
    return v5
.end method
