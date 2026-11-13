.class public final synthetic Lcom/meridian/nullcloud/e;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:I

.field public final synthetic b:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Object;I)V
    .locals 0

    iput p2, p0, Lcom/meridian/nullcloud/e;->a:I

    iput-object p1, p0, Lcom/meridian/nullcloud/e;->b:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 2

    iget-object v0, p0, Lcom/meridian/nullcloud/e;->b:Ljava/lang/Object;

    iget v1, p0, Lcom/meridian/nullcloud/e;->a:I

    packed-switch v1, :pswitch_data_0

    sget v1, Lcom/meridian/nullcloud/MainActivity;->g:I

    check-cast v0, Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v0}, Lcom/meridian/nullcloud/MainActivity;->c()V

    return-void

    :pswitch_0
    check-cast v0, Lcom/meridian/nullcloud/FamilyPrefs$Link;

    invoke-static {v0}, Lcom/meridian/nullcloud/FamilyPrefs$Link;->a(Lcom/meridian/nullcloud/FamilyPrefs$Link;)V

    return-void

    nop

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_0
    .end packed-switch
.end method
