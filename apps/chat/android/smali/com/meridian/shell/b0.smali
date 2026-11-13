.class public final Lcom/meridian/shell/b0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:Ljava/lang/String;

.field public final synthetic b:Ljava/lang/String;

.field public final synthetic c:Lcom/meridian/shell/MainActivity$Deck;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity$Deck;Ljava/lang/String;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/b0;->c:Lcom/meridian/shell/MainActivity$Deck;

    iput-object p2, p0, Lcom/meridian/shell/b0;->a:Ljava/lang/String;

    iput-object p3, p0, Lcom/meridian/shell/b0;->b:Ljava/lang/String;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 5

    iget-object v0, p0, Lcom/meridian/shell/b0;->c:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v1, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v2, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    iget-object v2, v1, Lcom/meridian/shell/MainActivity;->o:Landroid/speech/tts/TextToSpeech;

    if-eqz v2, :cond_0

    goto :goto_0

    :cond_0
    new-instance v2, Landroid/speech/tts/TextToSpeech;

    new-instance v3, Lcom/meridian/shell/l;

    invoke-direct {v3, v1}, Lcom/meridian/shell/l;-><init>(Lcom/meridian/shell/MainActivity;)V

    invoke-direct {v2, v1, v3}, Landroid/speech/tts/TextToSpeech;-><init>(Landroid/content/Context;Landroid/speech/tts/TextToSpeech$OnInitListener;)V

    iput-object v2, v1, Lcom/meridian/shell/MainActivity;->o:Landroid/speech/tts/TextToSpeech;

    :goto_0
    iget-object v1, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iget-object v2, v1, Lcom/meridian/shell/MainActivity;->o:Landroid/speech/tts/TextToSpeech;

    if-eqz v2, :cond_4

    iget-boolean v1, v1, Lcom/meridian/shell/MainActivity;->p:Z

    if-nez v1, :cond_1

    goto :goto_1

    :cond_1
    iget-object v1, p0, Lcom/meridian/shell/b0;->a:Ljava/lang/String;

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v2

    if-lez v2, :cond_3

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v2

    const/16 v3, 0x78

    if-gt v2, v3, :cond_3

    :try_start_0
    iget-object v2, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iget-object v2, v2, Lcom/meridian/shell/MainActivity;->o:Landroid/speech/tts/TextToSpeech;

    invoke-virtual {v2}, Landroid/speech/tts/TextToSpeech;->getVoices()Ljava/util/Set;

    move-result-object v2

    if-eqz v2, :cond_3

    invoke-interface {v2}, Ljava/util/Set;->iterator()Ljava/util/Iterator;

    move-result-object v2

    :cond_2
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_3

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Landroid/speech/tts/Voice;

    if-eqz v3, :cond_2

    invoke-virtual {v3}, Landroid/speech/tts/Voice;->getName()Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v1, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-eqz v4, :cond_2

    iget-object v1, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iget-object v1, v1, Lcom/meridian/shell/MainActivity;->o:Landroid/speech/tts/TextToSpeech;

    invoke-virtual {v1, v3}, Landroid/speech/tts/TextToSpeech;->setVoice(Landroid/speech/tts/Voice;)I
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_3
    iget-object v0, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity;->o:Landroid/speech/tts/TextToSpeech;

    iget-object v1, p0, Lcom/meridian/shell/b0;->b:Ljava/lang/String;

    const/4 v2, 0x0

    const/4 v3, 0x0

    const-string v4, "meridian-mesh"

    invoke-virtual {v0, v1, v2, v3, v4}, Landroid/speech/tts/TextToSpeech;->speak(Ljava/lang/CharSequence;ILandroid/os/Bundle;Ljava/lang/String;)I

    :cond_4
    :goto_1
    return-void
.end method
