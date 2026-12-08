# 大语言模型

## 在线推理（常规）

|模型名称 |条件<br><br>  <br><br>K token |<br>输入<br><br><br><br>非音频<br><br><br><br>元/M token<br> |<br>输入<br><br><br><br>音频<br><br><br><br>元/M token<br> |<br>缓存命中<br><br><br><br>非音频<br><br><br><br>元/M token<br> |<br>缓存命中<br><br><br><br>音频<br><br><br><br>元/M token<br> |<br>输出<br><br><br><br><br><br><br><br>元/M token<br> |<br>缓存存储<br><br><br><br><br><br><br><br>元/M token/小时<br> |
|---|---|---|---|---|---|---|---|
|Doubao\-Seed\-Evolving |输入长度 [0, 1024] |<br>6.00<br> |<br>\-<br> |<br>1.20<br> |<br>\-<br> |<br>30.00<br> |<br>0.017<br> |
|Doubao\-Seed\-2.0\-pro |输入长度 [0, 32] |<br>3.20<br> |<br>\-<br> |<br>0.64<br> |<br>\-<br> |<br>16.00<br> |<br>0.017<br> |
||输入长度 (32, 128] |<br>4.80<br> |<br>\-<br> |<br>0.96<br> |<br>\-<br> |<br>24.00<br> |<br>0.017<br> |
||输入长度 (128, 256] |<br>9.60<br> |<br>\-<br> |<br>1.92<br> |<br>\-<br> |<br>48.00<br> |<br>0.017<br> |
|Doubao\-Seed\-Translation |\- |<br>1.20<br> |<br>\-<br> |<br>\-<br> |<br>\-<br> |<br>3.60<br> |<br>\-<br> |
|DeepSeek\-V4.1\-Flash |空闲时段 |<br>1.00<br> |<br>\-<br> |<br>0.02<br> |<br>\-<br> |<br>4.00<br> |<br>0.017<br> |
||高峰时段 |<br>2.00<br> |<br>\-<br> |<br>0.04<br> |<br>\-<br> |<br>8.00<br> |<br>0.017<br> |
|DeepSeek\-V4.1\-Flash经济版 |空闲时段 |<br>0.80<br> |<br>\-<br> |<br>0.016<br> |<br>\-<br> |<br>3.20<br> |<br>0.017<br> |
||高峰时段 |<br>1.60<br> |<br>\-<br> |<br>0.032<br> |<br>\-<br> |<br>6.40<br> |<br>0.017<br> |
|DeepSeek\-V4\-Pro正式版 |\- |<br>9.00<br> |<br>\-<br> |<br>0.30<br> |<br>\-<br> |<br>27.00<br> |<br>0.017<br> |

## 在线推理（低延迟）

|模型名称 |条件<br><br>  <br><br>K token |<br>输入<br><br><br><br>非音频<br><br><br><br>元/M token<br> |<br>输入<br><br><br><br>音频<br><br><br><br>元/M token<br> |<br>缓存命中<br><br><br><br>非音频<br><br><br><br>元/M token<br> |<br>缓存命中<br><br><br><br>音频<br><br><br><br>元/M token<br> |<br>输出<br><br><br><br><br><br><br><br>元/M token<br> |
|---|---|---|---|---|---|---|
|Doubao\-Seed\-2.1\-lite |输入长度 [0, 1024] |<br>1.60<br> |<br>24.00<br> |<br>0.32<br> |<br>4.80<br> |<br>5.40<br> |

# 视频生成模型
